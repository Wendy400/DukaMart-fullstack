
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




class IsCustomer(BasePermission):
    """
    Allows authenticated customers only.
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
