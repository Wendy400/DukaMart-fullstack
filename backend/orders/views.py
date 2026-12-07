from django.shortcuts import render
from rest_framework import generics, status, serializers
from rest_framework.response import Response

from .models import Order
from .serializers import OrderCreateSerializer, OrderItemSerializer

# Create your views here.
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
        ]


class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order = serializer.save()

        # Return the complete order, including its items.
        response_serializer = OrderDetailSerializer(order)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )
