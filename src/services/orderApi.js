import { requestJson } from './api.js';

export function createOrder(orderData) {
  return requestJson(
    '/api/orders/',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    },
    'Failed to place order.'
  );
}

export function fetchMyOrders() {
  return requestJson('/api/orders/mine/', undefined, 'Failed to load orders.');
}

export function fetchOrder(orderId) {
  return requestJson(
    `/api/orders/${orderId}/`,
    undefined,
    'Failed to load this order.'
  );
}

export function initiateMpesaPayment(orderId) {
  return requestJson(
    `/api/orders/${orderId}/mpesa/stk-push/`,
    { method: 'POST' },
    'Could not start M-Pesa payment.'
  );
}

export function verifyMpesaPayment(orderId) {
  return requestJson(
    `/api/orders/${orderId}/mpesa/verify/`,
    { method: 'POST' },
    'Could not verify the payment.'
  );
}
