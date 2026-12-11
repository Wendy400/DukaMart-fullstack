
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class RegisterSerializer(serializers.ModelSerializer):

    # Password confirmation field
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'password2',
            'first_name',
            'last_name',
        ]

        extra_kwargs = {
            'password': {'write_only': True},
        }

    def validate(self, data):
        # Check whether both passwords match
        if data['password'] != data['password2']:
            raise serializers.ValidationError(
                {"password": "Passwords do not match."}
            )

        # Ensure email is not already registered
        if User.objects.filter(email__iexact=data['email']).exists():
            raise serializers.ValidationError(
                {"email": "This email is already registered."}
            )

        candidate = User(
            username=data['username'],
            email=data['email'],
            first_name=data.get('first_name', ''),
            last_name=data.get('last_name', ''),
        )
        try:
            validate_password(data['password'], user=candidate)
        except DjangoValidationError as error:
            raise serializers.ValidationError({"password": error.messages}) from error

        return data

    def create(self, validated_data):
        # Remove password confirmation before creating the user
        validated_data.pop('password2')

        # Create the user with a securely hashed password
        user = User.objects.create_user(**validated_data,
                                        is_staff=False,
                                        is_superuser=False)

        return user



    
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        # Authenticate the user and generate JWT tokens
        data = super().validate(attrs)

        # Include user information in the login response
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'is_staff': self.user.is_staff,
            'is_superuser': self.user.is_superuser,
            'role': 'admin' if self.user.is_staff else 'customer',
        }

        return data

