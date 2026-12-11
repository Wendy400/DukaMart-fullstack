
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsCustomer(BasePermission):
    """
    Allows access to authenticated users
    who are not staff or superusers.
    """

    def has_permission(self, request, view):
        user = request.user

        return (
            user
            and user.is_authenticated
            and not user.is_staff
            and not user.is_superuser
        )


class IsAdminOrReadOnly(BasePermission):
    """
    Anyone can view products.
    Only administrators can modify products.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class IsOrderOwnerOrAdmin(BasePermission):
    """Allow administrators or the customer who owns this order."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (
                user.is_staff
                or user.is_superuser
                or obj.customer_id == user.id
            )
        )
