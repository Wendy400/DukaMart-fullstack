from django.urls import path

from .views import (
    OrderCreateView,
    OrderListView,
    CustomerOrderListView,
    OrderDetailView,
    OrderStatusUpdateView,
    MpesaSTKPushView,
    mpesa_callback,
    MpesaPaymentVerificationView,
    
)

urlpatterns = [
    # Create a new order
    path('', OrderCreateView.as_view(), name='create-order'),

    # Retrieve all orders
    path('list/', OrderListView.as_view(), name='order-list'),

    # Retrieve the current customer's orders
    path('mine/', CustomerOrderListView.as_view(), name='customer-order-list'),

    # Retrieve a specific order
    path('<int:pk>/', OrderDetailView.as_view(), name='order-detail'),

    # Update an order's status
    path('<int:pk>/status/', OrderStatusUpdateView.as_view(), name='update-order-status'),

    path(
        '<int:order_id>/mpesa/stk-push/',
        MpesaSTKPushView.as_view(),
        name='mpesa-stk-push'
    ),

     path(
        'mpesa/callback/',
        mpesa_callback,
        name='mpesa-callback'
    ),

    path(
    '<int:order_id>/mpesa/verify/',
    MpesaPaymentVerificationView.as_view(),
    name='mpesa-payment-verification'
    ),


]
