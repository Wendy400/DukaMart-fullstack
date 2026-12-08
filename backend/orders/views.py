
from rest_framework import generics, status, serializers
from rest_framework.response import Response

from .models import Order
from .serializers import OrderCreateSerializer, OrderItemSerializer

import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from django.db import transaction

import re
from requests.exceptions import RequestException
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404

from services.mpesa import initiate_stk_push, query_stk_status


# Serializer for displaying a complete order
class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'customer_name',
            'phone_number',
            'delivery_address',
            'total_amount',
            'status',
            'created_at',
            'items',
            'payment_status',
            'mpesa_receipt_number',

        ]


# Serializer for updating an order's status
class OrderStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['status']


# Create a new customer order
class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order = serializer.save()

        response_serializer = OrderDetailSerializer(order)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )


# Retrieve all customer orders
class OrderListView(generics.ListAPIView):
    queryset = Order.objects.prefetch_related(
        'items__product'
    ).order_by('-created_at')

    serializer_class = OrderDetailSerializer


# Update an existing order's status
class OrderStatusUpdateView(generics.UpdateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderStatusSerializer




@csrf_exempt
@require_POST
def mpesa_callback(request):
    try:
        callback_data = json.loads(request.body)

        stk_callback = callback_data["Body"]["stkCallback"]

        checkout_request_id = stk_callback["CheckoutRequestID"]
        callback_result_code = int(stk_callback["ResultCode"])

        # Find the order associated with this payment
        order = Order.objects.filter(
            checkout_request_id=checkout_request_id
        ).first()

        if order is None:
            return JsonResponse({
                "ResultCode": 0,
                "ResultDesc": "Callback received"
            })


        # Extract the M-Pesa receipt from callback metadata
        metadata = stk_callback.get(
            "CallbackMetadata", {}
        ).get("Item", [])

        receipt_number = None

        for item in metadata:
            if item.get("Name") == "MpesaReceiptNumber":
                receipt_number = item.get("Value")

        # Verify the transaction directly with Safaricom
        try:
            verification = query_stk_status(checkout_request_id)

        except RequestException:
            return JsonResponse({
                "ResultCode": 0,
                "ResultDesc": "Callback received. Verification pending."
            })

        response_code = str(verification.get("ResponseCode", ""))
        query_result_code = verification.get("ResultCode")

        # Only process a transaction when Safaricom accepted the query
        if response_code != "0" or query_result_code is None:
            return JsonResponse({
                "ResultCode": 0,
                "ResultDesc": "Payment verification pending"
            })

        with transaction.atomic():
            order = Order.objects.select_for_update().get(
                id=order.id
            )


            # Confirm successful payment
            if (
                callback_result_code == 0
                and str(query_result_code) == "0"
                and receipt_number
            ):
                order.payment_status = "Paid"
                order.mpesa_receipt_number = receipt_number

                order.save(update_fields=[
                    "payment_status",
                    "mpesa_receipt_number"
                ])

            # Confirm unsuccessful payment
            elif (
                callback_result_code != 0
                and str(query_result_code) not in ("0", "4999")
            ):
                order.payment_status = "Failed"

                order.save(update_fields=[
                    "payment_status"
                ])

        return JsonResponse({
            "ResultCode": 0,
            "ResultDesc": "Callback processed"
        })

    except (KeyError, ValueError, TypeError):
        return JsonResponse({
            "ResultCode": 0,
            "ResultDesc": "Callback received"
        })


# Initiate M-Pesa STK Push for an existing order
class MpesaSTKPushView(APIView):

    def post(self, request, order_id):
        # Find the order
        order = get_object_or_404(Order, id=order_id)

        # Prevent another payment request for an already paid order
        if order.payment_status == "Paid":
            return Response(
                {"error": "This order has already been paid."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert Kenyan phone numbers to 254 format
        phone = re.sub(r"[\s+]", "", order.phone_number)

        if phone.startswith("0"):
            phone = "254" + phone[1:]

        # Validate the phone number
        if not re.fullmatch(r"254[17]\d{8}", phone):
            return Response(
                {"error": "Invalid Kenyan phone number."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Send the STK Push request to Safaricom
            mpesa_response = initiate_stk_push(
                phone_number=phone,
                amount=int(order.total_amount),
                order_id=order.id
            )

            checkout_request_id = mpesa_response.get(
                "CheckoutRequestID"
            )

            if not checkout_request_id:
                return Response(
                    {
                        "error": "Safaricom did not return a checkout request ID.",
                        "details": mpesa_response
                    },
                    status=status.HTTP_502_BAD_GATEWAY
                )

            # Save the checkout request ID for callback matching
            order.checkout_request_id = checkout_request_id
            order.save(update_fields=["checkout_request_id"])

            return Response(
                {
                    "message": "STK Push sent successfully.",
                    "checkout_request_id": checkout_request_id,
                    "response": mpesa_response
                },
                status=status.HTTP_200_OK
            )

        except RequestException:
            return Response(
                {"error": "Unable to connect to the M-Pesa service."},
                status=status.HTTP_502_BAD_GATEWAY
            )


    

# Verify an M-Pesa transaction using Safaricom STK Query

class MpesaPaymentVerificationView(APIView):

    def post(self, request, order_id):
        order = get_object_or_404(Order, id=order_id)

        if not order.checkout_request_id:
            return Response(
                {"error": "No M-Pesa payment request found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if order.payment_status == "Paid":
            return Response({
                "message": "Payment already confirmed.",
                "payment_status": "Paid",
                "receipt_number": order.mpesa_receipt_number,
            })

        try:
            result = query_stk_status(order.checkout_request_id)

            # ResponseCode means the query request was accepted.
            if str(result.get("ResponseCode")) != "0":
                return Response({
                    "message": "Safaricom could not process the query yet.",
                    "payment_status": "Pending",
                    "safaricom_response": result,
                })

            # ResultCode gives the actual transaction outcome.
            result_code = result.get("ResultCode")

            if result_code is None:
                return Response({
                    "message": "Payment is still being processed.",
                    "payment_status": "Pending",
                })

            # Safaricom uses 4999 when the transaction is still processing
            if str(result_code) == "4999":
                 with transaction.atomic():
                     order = Order.objects.select_for_update().get(id=order_id)

                     if order.payment_status != "Paid":
                         order.payment_status = "Pending"
                         order.save(update_fields=["payment_status"])

                 return Response({
                    "message": "Payment is still being processed. Please check again shortly.",
                    "payment_status": "Pending",
                    "safaricom_response": result
                 })

            

            with transaction.atomic():
                order = Order.objects.select_for_update().get(
                    id=order_id
                )

                if order.payment_status == "Paid":
                    return Response({
                        "message": "Payment already confirmed.",
                        "payment_status": "Paid",
                        "receipt_number": order.mpesa_receipt_number,
                    })

                if str(result_code) == "0":
                    order.payment_status = "Paid"
                else:
                    order.payment_status = "Failed"

                order.save(update_fields=["payment_status"])

            return Response({
                "message": "Payment verification completed.",
                "payment_status": order.payment_status,
                "receipt_number": order.mpesa_receipt_number,
                "safaricom_response": result,
            })

        except RequestException as error:
            print("MPESA VERIFICATION ERROR:", error)

            return Response(
                {
                    "error": "Unable to contact Safaricom.",
                    "details": str(error),
                    "payment_status": "Pending"
        },
        status=502
    )
