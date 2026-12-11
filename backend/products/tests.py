from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Product


class ProductApiPermissionTests(TestCase):
    def setUp(self):
        self.customer = get_user_model().objects.create_user(
            username='customer',
            password='Customer-pass-123',
        )
        self.admin = get_user_model().objects.create_user(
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

    def test_products_are_publicly_readable(self):
        response = self.client.get('/api/products/')
        self.assertEqual(response.status_code, 200)
        self.assertIn(
            self.product.sku,
            [product['sku'] for product in response.data],
        )

    def test_only_admin_can_change_products(self):
        payload = {
            'name': 'New item',
            'sku': 'SHOP-2',
            'category': 'Home',
            'price': '4.00',
            'stock': 2,
        }
        self.assertEqual(
            self.client.post('/api/products/', payload, format='json').status_code,
            401,
        )

        self.client.force_authenticate(user=self.customer)
        self.assertEqual(
            self.client.post('/api/products/', payload, format='json').status_code,
            403,
        )

        self.client.force_authenticate(user=self.admin)
        self.assertEqual(
            self.client.post('/api/products/', payload, format='json').status_code,
            201,
        )
