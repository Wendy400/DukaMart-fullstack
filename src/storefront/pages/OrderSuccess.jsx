import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  fetchOrder,
  initiateMpesaPayment,
  verifyMpesaPayment,
} from '../../services/orderApi.js';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order && Boolean(orderId));
  const [paymentStarting, setPaymentStarting] = useState(false);
  const [paymentPolling, setPaymentPolling] = useState(false);
  const [paymentActive, setPaymentActive] = useState(
    Boolean(location.state?.order?.has_pending_payment)
  );
  const [error, setError] = useState('');
  const [paymentMessage, setPaymentMessage] = useState('');

  useEffect(() => {
    if (!orderId || String(order?.id) === orderId) return undefined;

    let active = true;
    setLoading(true);
    fetchOrder(orderId)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId, order?.id]);

  useEffect(() => {
    if (order?.has_pending_payment) {
      setPaymentActive(true);
      setPaymentPolling(true);
    }
  }, [order?.has_pending_payment]);

  useEffect(() => {
    if (!paymentPolling || !orderId) return undefined;

    let active = true;
    let timer;

    async function pollPayment() {
      timer = window.setTimeout(async () => {
        try {
          const result = await verifyMpesaPayment(orderId);
          if (!active) return;

          setOrder((current) => ({
            ...current,
            payment_status: result.payment_status,
            mpesa_receipt_number: result.receipt_number || current.mpesa_receipt_number,
            has_pending_payment: result.payment_status === 'Pending',
          }));
          setPaymentActive(result.payment_status === 'Pending');
          setPaymentMessage(result.message);

          if (result.payment_status !== 'Pending') {
            setPaymentPolling(false);
          } else {
            pollPayment();
          }
        } catch (requestError) {
          if (!active) return;
          setError(requestError.message);
          setPaymentPolling(false);
        }
      }, 4000);
    }

    pollPayment();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [paymentPolling, orderId]);

  async function handlePaymentAction() {
    setPaymentStarting(true);
    setError('');
    setPaymentMessage('');

    try {
      if (paymentActive) {
        const result = await verifyMpesaPayment(orderId || order.id);
        setOrder((current) => ({
          ...current,
          payment_status: result.payment_status,
          mpesa_receipt_number: result.receipt_number || current.mpesa_receipt_number,
          has_pending_payment: result.payment_status === 'Pending',
        }));
        setPaymentActive(result.payment_status === 'Pending');
        setPaymentMessage(result.message);
        setPaymentPolling(result.payment_status === 'Pending');
      } else {
        await initiateMpesaPayment(orderId || order.id);
        setOrder((current) => ({
          ...current,
          payment_status: 'Pending',
          has_pending_payment: true,
        }));
        setPaymentActive(true);
        setPaymentMessage('M-Pesa prompt sent. Check your phone and enter your PIN.');
        setPaymentPolling(true);
      }
    } catch (requestError) {
      if (requestError.status === 409) {
        try {
          const currentOrder = await fetchOrder(orderId || order.id);
          setOrder(currentOrder);
          setPaymentActive(currentOrder.has_pending_payment);
          setPaymentPolling(currentOrder.has_pending_payment);
          setPaymentMessage('An M-Pesa request is already active. Check its status before trying again.');
          setError('');
        } catch (refreshError) {
          setError(`${requestError.message} ${refreshError.message}`);
        }
      } else {
        setError(requestError.message);
      }
    } finally {
      setPaymentStarting(false);
    }
  }

  if (loading) {
    return <p className="mx-auto max-w-3xl p-8 text-center text-slate-500">Loading order...</p>;
  }

  if (error && !order) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <p className="mb-4 text-red-700" role="alert">{error}</p>
        <Link to="/store/orders" className="font-semibold text-blue-700 hover:underline">
          Return to your orders
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="mb-4 text-2xl font-bold text-slate-800">No order information found</h1>
        <Link to="/store/shop" className="text-blue-600 hover:underline">Continue shopping</Link>
      </div>
    );
  }

  const isPaid = order.payment_status === 'Paid';

  return (
    <div className="mx-auto max-w-3xl p-6">
      <section className="mb-6 rounded-2xl bg-white p-8 text-center shadow-sm">
        <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
          isPaid ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-700'
        }`}>
          {isPaid ? '✓' : '🧾'}
        </div>
        <h1 className="mb-3 text-3xl font-bold text-slate-800">
          {isPaid ? 'Payment confirmed' : 'Order received'}
        </h1>
        <p className="text-slate-500">
          {isPaid
            ? 'Thank you for shopping with DukaMart. Your payment is confirmed.'
            : 'Your order has been saved. Complete payment with M-Pesa to finish your purchase.'}
        </p>
        <p className="mt-4 font-semibold text-blue-600">Order Number: #{order.id}</p>
      </section>

      <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">M-Pesa payment</h2>
            <p className="mt-1 text-sm text-slate-500">
              Status: <span className="font-semibold text-slate-800">{order.payment_status}</span>
            </p>
          </div>
          {order.mpesa_receipt_number && (
            <p className="text-sm text-slate-600">
              Receipt: <span className="font-semibold">{order.mpesa_receipt_number}</span>
            </p>
          )}
        </div>

        {paymentMessage && (
          <p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800" role="status">
            {paymentMessage}
          </p>
        )}
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}

        {!isPaid && (
          <button
            type="button"
            onClick={handlePaymentAction}
            disabled={paymentStarting}
            className="mt-5 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {paymentStarting
              ? paymentActive ? 'Checking payment...' : 'Sending prompt...'
              : paymentActive
                ? 'Check payment status'
                : order.payment_status === 'Failed'
                  ? 'Try M-Pesa payment again'
                  : 'Pay with M-Pesa'}
          </button>
        )}
        {paymentPolling && (
          <p className="mt-3 text-sm text-slate-500" role="status">
            Checking payment status. You can safely leave this page and return from Your Orders.
          </p>
        )}
      </section>

      <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">Delivery information</h2>
        <div className="space-y-2 text-slate-600">
          <p><span className="font-medium text-slate-800">Name: </span>{order.customer_name}</p>
          <p><span className="font-medium text-slate-800">Phone: </span>{order.phone_number}</p>
          <p><span className="font-medium text-slate-800">Address: </span>{order.delivery_address}</p>
        </div>
      </section>

      <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">Order summary</h2>
        <div className="space-y-4">
          {order.items?.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b pb-3">
              <div>
                <p className="font-medium text-slate-800">{item.product_name}</p>
                <p className="text-sm text-slate-500">Quantity: {item.quantity}</p>
              </div>
              <p className="font-medium">
                KSh {(Number(item.price) * item.quantity).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-between text-lg font-bold">
          <span>Total amount</span>
          <span className="text-blue-600">KSh {Number(order.total_amount).toLocaleString()}</span>
        </div>
      </section>

      <Link
        to="/store/orders"
        className="mb-3 block w-full rounded-lg border border-slate-300 py-3 text-center font-semibold text-slate-700 hover:bg-slate-50"
      >
        View your orders
      </Link>
      <Link
        to="/store/shop"
        className="block w-full rounded-lg bg-blue-600 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
      >
        Continue shopping
      </Link>
    </div>
  );
}
