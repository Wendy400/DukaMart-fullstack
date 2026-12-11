from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from products.models import Product
from .models import Order, OrderItem


class OrderApiTests(TestCase):
    def setUp(self):
        user_model = get_user_model()
        self.customer = user_model.objects.create_user(
            username='customer',
            password='Customer-pass-123',
        )
        self.other_customer = user_model.objects.create_user(
            username='other-customer',
            password='Customer-pass-123',
        )
        self.admin = user_model.objects.create_user(
            username='admin',
            password='Admin-pass-123',
            is_staff=True,
        )
        self.product = Product.objects.create(
            name='Shop item',
            sku='SHOP-1',
            category='Home',
            price=Decimal('12.50'),
            stock=5,
        )
        self.client = APIClient()

    def authenticate(self, user):
        self.client.force_authenticate(user=user)

    def create_order(self, customer=None):
        order = Order.objects.create(
            customer=customer or self.customer,
            customer_name='Customer Name',
            phone_number='0712345678',
            delivery_address='Nairobi',
            total_amount=Decimal('25.00'),
        )
        OrderItem.objects.create(
            order=order,
            product=self.product,
            quantity=2,
            price=self.product.price,
        )
        self.product.stock -= 2
        self.product.save(update_fields=['stock'])
        return order

    def test_guest_cannot_create_orders_or_list_all_orders(self):
        payload = {
            'customer_name': 'Guest',
            'phone_number': '0712345678',
            'delivery_address': 'Nairobi',
            'items': [{'product_id': self.product.id, 'quantity': 1}],
        }

        self.assertEqual(self.client.post('/api/orders/', payload).status_code, 401)
        self.assertEqual(self.client.get('/api/orders/list/').status_code, 401)

    def test_customer_order_is_bound_to_customer_and_reserves_stock(self):
        self.authenticate(self.customer)
        response = self.client.post(
            '/api/orders/',
            {
                'customer_name': 'Customer Name',
                'phone_number': '0712345678',
                'delivery_address': 'Nairobi',
                'items': [{'product_id': self.product.id, 'quantity': 2}],
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        order = Order.objects.get(pk=response.data['id'])
        self.assertEqual(order.customer, self.customer)
        self.assertEqual(order.total_amount, Decimal('25.00'))
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)

    def test_admin_can_place_order_and_view_their_storefront_orders(self):
        self.authenticate(self.admin)
        response = self.client.post(
            '/api/orders/',
            {
                'customer_name': 'Admin Shopper',
                'phone_number': '0712345678',
                'delivery_address': 'Nairobi',
                'items': [{'product_id': self.product.id, 'quantity': 1}],
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        order = Order.objects.get(pk=response.data['id'])
        self.assertEqual(order.customer, self.admin)

        response = self.client.get('/api/orders/mine/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [order.id])

    def test_order_rejects_invalid_phone_before_reserving_stock(self):
        self.authenticate(self.customer)
        response = self.client.post(
            '/api/orders/',
            {
                'customer_name': 'Customer Name',
                'phone_number': '123',
                'delivery_address': 'Nairobi',
                'items': [{'product_id': self.product.id, 'quantity': 1}],
            },
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

    def test_customer_can_only_list_and_read_their_own_orders(self):
        own_order = self.create_order()
        other_order = self.create_order(self.other_customer)
        self.authenticate(self.customer)

        response = self.client.get('/api/orders/mine/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [own_order.id])
        self.assertEqual(self.client.get(f'/api/orders/{own_order.id}/').status_code, 200)
        self.assertEqual(self.client.get(f'/api/orders/{other_order.id}/').status_code, 404)

    def test_only_admin_can_list_all_orders_or_change_order_status(self):
        order = self.create_order()
        self.authenticate(self.customer)

        self.assertEqual(self.client.get('/api/orders/list/').status_code, 403)
        self.assertEqual(
            self.client.patch(
                f'/api/orders/{order.id}/status/',
                {'status': 'Processing'},
                format='json',
            ).status_code,
            403,
        )

        self.authenticate(self.admin)
        self.assertEqual(self.client.get('/api/orders/list/').status_code, 200)
        response = self.client.patch(
            f'/api/orders/{order.id}/status/',
            {'status': 'Processing'},
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        order.refresh_from_db()
        self.assertEqual(order.status, 'Processing')

    def test_cancelling_unpaid_order_releases_stock_once(self):
        order = self.create_order()
        self.authenticate(self.admin)

        response = self.client.patch(
            f'/api/orders/{order.id}/status/',
            {'status': 'Cancelled'},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

        self.client.patch(
            f'/api/orders/{order.id}/status/',
            {'status': 'Cancelled'},
            format='json',
        )
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

        response = self.client.patch(
            f'/api/orders/{order.id}/status/',
            {'status': 'Processing'},
            format='json',
        )
        self.assertEqual(response.status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

    def test_paid_order_cannot_be_cancelled_before_refund(self):
        order = self.create_order()
        order.payment_status = 'Paid'
        order.save(update_fields=['payment_status'])
        self.authenticate(self.admin)

        response = self.client.patch(
            f'/api/orders/{order.id}/status/',
            {'status': 'Cancelled'},
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)

    @patch('orders.views.initiate_stk_push')
    def test_mpesa_payment_can_only_be_started_by_order_owner_or_admin(self, initiate):
        order = self.create_order()
        self.authenticate(self.other_customer)
        response = self.client.post(f'/api/orders/{order.id}/mpesa/stk-push/')
        self.assertEqual(response.status_code, 404)
        initiate.assert_not_called()

        self.authenticate(self.customer)
        initiate.return_value = {'CheckoutRequestID': 'checkout-request'}
        response = self.client.post(f'/api/orders/{order.id}/mpesa/stk-push/')
        self.assertEqual(response.status_code, 200)
        order.refresh_from_db()
        self.assertEqual(order.checkout_request_id, 'checkout-request')

        response = self.client.post(f'/api/orders/{order.id}/mpesa/stk-push/')
        self.assertEqual(response.status_code, 409)
        initiate.assert_called_once()

    @patch('orders.views.query_stk_status')
    def test_owner_can_verify_mpesa_payment(self, query_status):
        order = self.create_order()
        order.checkout_request_id = 'checkout-request'
        order.save(update_fields=['checkout_request_id'])
        self.authenticate(self.customer)
        query_status.return_value = {'ResponseCode': '0', 'ResultCode': '0'}

        response = self.client.post(f'/api/orders/{order.id}/mpesa/verify/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['payment_status'], 'Paid')
        order.refresh_from_db()
        self.assertEqual(order.payment_status, 'Paid')
