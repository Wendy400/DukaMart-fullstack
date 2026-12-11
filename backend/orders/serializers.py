
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from products.models import Product
from services.mpesa import normalize_phone
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'quantity',
            'price',
            'subtotal',
        ]

    def get_subtotal(self, obj):
        return obj.price * obj.quantity


class OrderCreateSerializer(serializers.ModelSerializer):

    # These are the products the customer wants to purchase.
    items = serializers.ListField(
        child=serializers.DictField(),
        write_only=True
    )

    class Meta:
        model = Order
        fields = [
            'id',
            'customer_name',
            'phone_number',
            'delivery_address',
            'items',
        ]

    def validate_phone_number(self, value):
        if normalize_phone(value) is None:
            raise serializers.ValidationError(
                "Enter a valid Kenyan mobile number."
            )
        return value

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError(
                "Your cart cannot be empty."
            )

        product_ids = []

        for item in items:
            if 'product_id' not in item or 'quantity' not in item:
                raise serializers.ValidationError(
                    "Each item must contain product_id and quantity."
                )

            try:
                product_id = int(item['product_id'])
                quantity = int(item['quantity'])
            except (TypeError, ValueError):
                raise serializers.ValidationError(
                    "Product IDs and quantities must be whole numbers."
                )

            if quantity < 1:
                raise serializers.ValidationError(
                    "Product quantity must be at least 1."
                )

            if product_id in product_ids:
                raise serializers.ValidationError(
                    "A product should only appear once in the order."
                )

            product_ids.append(product_id)

        return items

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')

        # Check products and stock before creating the order.
        products = []
        total_amount = Decimal('0.00')

        for item in items_data:
            product = Product.objects.select_for_update().filter(
                id=int(item['product_id'])
            ).first()

            if product is None:
                raise serializers.ValidationError(
                    f"Product {item['product_id']} does not exist."
                )

            quantity = int(item['quantity'])

            if product.stock < quantity:
                raise serializers.ValidationError(
                    f"Not enough stock for {product.name}. "
                    f"Available stock: {product.stock}."
                )

            products.append((product, quantity))
            total_amount += product.price * quantity

        # Create the order using the total calculated by Django.
        order = Order.objects.create(**validated_data, total_amount=total_amount)

        # Create order items and reduce product stock.
        for product, quantity in products:
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                price=product.price
            )

            product.stock -= quantity
            product.save(update_fields=['stock'])

        return order
