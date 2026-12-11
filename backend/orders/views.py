import json
import logging

from django.db import transaction
from django.db.models import F
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from requests.exceptions import HTTPError, RequestException
from rest_framework import generics, serializers, status
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product
from services.mpesa import initiate_stk_push, normalize_phone, query_stk_status
from accounts.permissions import IsOrderOwnerOrAdmin

from .models import Order
from .serializers import OrderCreateSerializer, OrderItemSerializer

logger = logging.getLogger(__name__)

# Safaricom expects this acknowledgement from the callback URL
MPESA_ACK = {"ResultCode": 0, "ResultDesc": "Accepted"}


# ---------------------------------------------------------------------------
# Serializers
# ---------------------------------------------------------------------------

class OrderDetailSerializer(serializers.ModelSerializer):
    """Full order details, including items and payment information."""

    items = OrderItemSerializer(many=True, read_only=True)
    has_pending_payment = serializers.SerializerMethodField()

    def get_has_pending_payment(self, obj):
        return bool(obj.checkout_request_id and obj.payment_status == "Pending")

    class Meta:
        model = Order
        fields = [
            "id",
            "customer_name",
            "phone_number",
            "delivery_address",
            "total_amount",
            "status",
            "created_at",
            "items",
            "payment_status",
            "mpesa_receipt_number",
            "has_pending_payment",
        ]


class OrderStatusSerializer(serializers.ModelSerializer):
    """Used by the admin to update the fulfilment status of an order."""

    class Meta:
        model = Order
        fields = ["status"]

    def validate_status(self, value):
        order = self.instance
        if order.status == "Cancelled" and value != "Cancelled":
            raise serializers.ValidationError("Cancelled orders cannot be reopened.")
        if value == "Cancelled" and order.payment_status == "Paid":
            raise serializers.ValidationError(
                "Paid orders cannot be cancelled before a refund is processed."
            )
        if (
            value == "Cancelled"
            and order.payment_status == "Pending"
            and order.checkout_request_id
        ):
            raise serializers.ValidationError(
                "Verify the active M-Pesa payment before cancelling this order."
            )
        return value


# ---------------------------------------------------------------------------
# Order views
# ---------------------------------------------------------------------------

class OrderCreateView(generics.CreateAPIView):
    """Create a new customer order."""

    queryset = Order.objects.all()
    serializer_class = OrderCreateSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save(customer=request.user)

        return Response(
            OrderDetailSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


class OrderListView(generics.ListAPIView):
    """List all orders, newest first."""

    queryset = Order.objects.prefetch_related("items__product").order_by("-created_at")
    serializer_class = OrderDetailSerializer
    permission_classes = [IsAdminUser]


class CustomerOrderListView(generics.ListAPIView):
    """List orders belonging to the authenticated user."""

    serializer_class = OrderDetailSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(customer=self.request.user)
            .prefetch_related("items__product")
            .order_by("-created_at")
        )


def get_accessible_order(request, order_id):
    orders = Order.objects.all()
    if not request.user.is_staff and not request.user.is_superuser:
        orders = orders.filter(customer=request.user)
    return get_object_or_404(orders, pk=order_id)


class OrderDetailView(generics.RetrieveAPIView):
    """Retrieve an order only for its owner or an administrator."""

    serializer_class = OrderDetailSerializer
    permission_classes = [IsOrderOwnerOrAdmin]

    def get_queryset(self):
        orders = Order.objects.prefetch_related("items__product")
        if not self.request.user.is_staff and not self.request.user.is_superuser:
            orders = orders.filter(customer=self.request.user)
        return orders


class OrderStatusUpdateView(generics.UpdateAPIView):
    """Update an order's fulfilment status."""

    queryset = Order.objects.all()
    serializer_class = OrderStatusSerializer
    permission_classes = [IsAdminUser]

    def perform_update(self, serializer):
        with transaction.atomic():
            order = Order.objects.select_for_update().get(pk=serializer.instance.pk)
            new_status = serializer.validated_data.get("status", order.status)

            if order.status == "Cancelled" and new_status != "Cancelled":
                raise serializers.ValidationError(
                    {"status": "Cancelled orders cannot be reopened."}
                )
            if new_status == "Cancelled" and order.payment_status == "Paid":
                raise serializers.ValidationError(
                    {"status": "Paid orders cannot be cancelled before a refund is processed."}
                )
            if (
                new_status == "Cancelled"
                and order.payment_status == "Pending"
                and order.checkout_request_id
            ):
                raise serializers.ValidationError(
                    {"status": "Verify the active M-Pesa payment before cancelling this order."}
                )

            if new_status == "Cancelled" and order.status != "Cancelled":
                for item in order.items.all():
                    Product.objects.filter(pk=item.product_id).update(
                        stock=F("stock") + item.quantity
                    )

            serializer.instance = order
            serializer.save()


# ---------------------------------------------------------------------------
# M-Pesa helpers
# ---------------------------------------------------------------------------

def finalize_payment(order):
    """Ask Safaricom for the real outcome of a payment and update the order.

    Used by both the callback and the manual verification endpoint, so the
    payment logic lives in exactly one place.

    Returns the raw STK Query response. The order is only changed when
    Safaricom reports a final result (success or failure). Raises
    RequestException if Safaricom cannot be reached.
    """
    result = query_stk_status(order.checkout_request_id)

    # The query itself was not accepted, so we know nothing yet
    if str(result.get("ResponseCode")) != "0":
        return result

    result_code = result.get("ResultCode")

    # No result, or 4999 = transaction is still being processed
    if result_code is None or str(result_code) == "4999":
        return result

    with transaction.atomic():
        locked = Order.objects.select_for_update().get(pk=order.pk)

        # Never change an order that is already paid. If the receipt arrived
        # after the payment was confirmed, fill it in now.
        if locked.payment_status == "Paid":
            if not locked.mpesa_receipt_number and locked.callback_receipt:
                locked.mpesa_receipt_number = locked.callback_receipt
                locked.save(update_fields=["mpesa_receipt_number"])
            return result

        if str(result_code) == "0":
            locked.payment_status = "Paid"
            # May still be empty if the callback has not arrived yet; the
            # callback will fill it in through the branch above.
            if locked.callback_receipt:
                locked.mpesa_receipt_number = locked.callback_receipt
        else:
            locked.payment_status = "Failed"

        locked.save(update_fields=["payment_status", "mpesa_receipt_number"])

    return result


# ---------------------------------------------------------------------------
# M-Pesa views
# ---------------------------------------------------------------------------

@csrf_exempt
@require_POST
def mpesa_callback(request):
    """Receive the payment result that Safaricom posts after an STK Push."""
    logger.info("M-Pesa callback received")

    try:
        stk_callback = json.loads(request.body)["Body"]["stkCallback"]
        checkout_request_id = stk_callback["CheckoutRequestID"]
        callback_result_code = int(stk_callback["ResultCode"])
    except (KeyError, ValueError, TypeError):
        return JsonResponse(MPESA_ACK)

    order = Order.objects.filter(checkout_request_id=checkout_request_id).first()
    if order is None:
        return JsonResponse(MPESA_ACK)

    # Read the metadata items (receipt, amount, phone, date)
    items = {
        item.get("Name"): item.get("Value")
        for item in stk_callback.get("CallbackMetadata", {}).get("Item", [])
    }

    # Sanity check: the paid amount must match the order total
    amount = items.get("Amount")
    if amount is not None and round(float(amount)) != round(float(order.total_amount)):
        logger.warning(
            "M-Pesa amount mismatch for order %s: paid %s, expected %s",
            order.id, amount, order.total_amount,
        )
        return JsonResponse(MPESA_ACK)

    # Always store what Safaricom told us. Safaricom does not retry callbacks,
    # so the receipt must be saved even if verification cannot happen yet.
    Order.objects.filter(pk=order.pk).update(
        callback_result_code=callback_result_code,
        callback_receipt=items.get("MpesaReceiptNumber") or "",
    )
    order.refresh_from_db()

    # Verify with Safaricom. If that fails, the verification endpoint
    # (or the frontend polling it) can finish the job later.
    try:
        finalize_payment(order)
    except RequestException:
        logger.exception("Could not verify M-Pesa payment for order %s", order.id)
    except RuntimeError:
        logger.exception("M-Pesa configuration is incomplete for order %s", order.id)

    return JsonResponse(MPESA_ACK)


class MpesaSTKPushView(APIView):
    """Send an STK Push prompt to the customer's phone for an existing order."""
    permission_classes = [IsOrderOwnerOrAdmin]

    def post(self, request, order_id):
        order = get_accessible_order(request, order_id)
        self.check_object_permissions(request, order)

        if order.payment_status == "Paid":
            return Response(
                {"error": "This order has already been paid."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if order.checkout_request_id and order.payment_status == "Pending":
            return Response(
                {"error": "A payment request is already in progress. Check its status before retrying."},
                status=status.HTTP_409_CONFLICT,
            )

        phone = normalize_phone(order.phone_number)
        if phone is None:
            return Response(
                {"error": "Invalid Kenyan phone number."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            mpesa_response = initiate_stk_push(
                phone_number=phone,
                amount=round(order.total_amount),
                order_id=order.id,
            )
        except HTTPError as error:
            # Safaricom answered, but rejected the request
            try:
                details = error.response.json()
            except (ValueError, AttributeError):
                details = {}
            logger.error("STK Push rejected: %s", details)
            return Response(
                {"error": details.get("errorMessage", "Safaricom rejected the payment request.")},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except RequestException:
            logger.exception("Could not reach M-Pesa for order %s", order.id)
            return Response(
                {"error": "Unable to connect to the M-Pesa service."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except RuntimeError:
            logger.exception("M-Pesa is not configured for order %s", order.id)
            return Response(
                {"error": "M-Pesa payments are not configured. Please contact store support."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        checkout_request_id = mpesa_response.get("CheckoutRequestID")
        if not checkout_request_id:
            return Response(
                {"error": "Safaricom did not return a checkout request ID."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        # Start a fresh payment attempt: store the new ID and clear old data
        order.checkout_request_id = checkout_request_id
        order.payment_status = "Pending"
        order.callback_result_code = None
        order.callback_receipt = ""
        order.save(update_fields=[
            "checkout_request_id",
            "payment_status",
            "callback_result_code",
            "callback_receipt",
        ])

        return Response(
            {
                "message": "STK Push sent. Please check your phone.",
                "checkout_request_id": checkout_request_id,
            },
            status=status.HTTP_200_OK,
        )


class MpesaPaymentVerificationView(APIView):
    """Check a payment with Safaricom. The frontend can poll this endpoint."""
    permission_classes = [IsOrderOwnerOrAdmin]

    def post(self, request, order_id):
        order = get_accessible_order(request, order_id)
        self.check_object_permissions(request, order)

        if not order.checkout_request_id:
            return Response(
                {"error": "No M-Pesa payment request found for this order."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if order.payment_status != "Paid":
            try:
                finalize_payment(order)
            except RequestException:
                logger.exception("M-Pesa verification failed for order %s", order.id)
                return Response(
                    {
                        "error": "Unable to contact Safaricom. Please try again shortly.",
                        "payment_status": order.payment_status,
                    },
                    status=status.HTTP_502_BAD_GATEWAY,
                )
            except RuntimeError:
                logger.exception("M-Pesa is not configured for order %s", order.id)
                return Response(
                    {
                        "error": "M-Pesa payments are not configured. Please contact store support.",
                        "payment_status": order.payment_status,
                    },
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
            order.refresh_from_db()

        messages = {
            "Paid": "Payment confirmed.",
            "Failed": "Payment failed or was cancelled.",
        }

        return Response({
            "message": messages.get(
                order.payment_status,
                "Payment is still being processed. Please check again shortly.",
            ),
            "payment_status": order.payment_status,
            "receipt_number": order.mpesa_receipt_number,
        })