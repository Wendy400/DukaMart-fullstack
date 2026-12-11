from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient


class AccountApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_registration_creates_customer_with_hashed_password(self):
        response = self.client.post(
            '/api/accounts/register/',
            {
                'username': 'new-customer',
                'email': 'new@example.com',
                'first_name': 'New',
                'last_name': 'Customer',
                'password': 'Strong-pass-123',
                'password2': 'Strong-pass-123',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        user = get_user_model().objects.get(username='new-customer')
        self.assertTrue(user.check_password('Strong-pass-123'))
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_registration_rejects_mismatched_passwords(self):
        response = self.client.post(
            '/api/accounts/register/',
            {
                'username': 'new-customer',
                'email': 'new@example.com',
                'first_name': 'New',
                'last_name': 'Customer',
                'password': 'Strong-pass-123',
                'password2': 'Different-pass-123',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(get_user_model().objects.filter(username='new-customer').exists())

    def test_registration_rejects_weak_passwords(self):
        response = self.client.post(
            '/api/accounts/register/',
            {
                'username': 'new-customer',
                'email': 'new@example.com',
                'first_name': 'New',
                'last_name': 'Customer',
                'password': 'password',
                'password2': 'password',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn('password', response.data)

    def test_login_returns_role_and_tokens(self):
        get_user_model().objects.create_user(
            username='admin',
            password='Admin-pass-123',
            is_staff=True,
        )

        response = self.client.post(
            '/api/accounts/login/',
            {'username': 'admin', 'password': 'Admin-pass-123'},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['user']['role'], 'admin')
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
