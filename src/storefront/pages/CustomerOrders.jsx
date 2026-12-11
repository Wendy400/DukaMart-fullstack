import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../../services/orderApi.js';

const formatPrice = (amount) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
  }).format(Number(amount));

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchMyOrders()
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : data.results || []);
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
  }, []);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900">Your orders</h1>
        <p className="mt-2 text-slate-500">Review order progress and payment status.</p>
      </header>

      {loading && <p className="rounded-xl bg-white p-6 text-slate-500">Loading your orders...</p>}
      {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700" role="alert">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-slate-800">You haven’t placed an order yet.</p>
          <Link to="/store/shop" className="mt-3 inline-block font-semibold text-blue-700 hover:underline">
            Browse the shop
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">Order #{order.id}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-blue-700">
                  {order.status}
                </span>
                <span className={`rounded-full px-3 py-1.5 ${
                  order.payment_status === 'Paid'
                    ? 'bg-green-50 text-green-700'
                    : order.payment_status === 'Failed'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-amber-50 text-amber-700'
                }`}>
                  Payment: {order.payment_status}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="font-bold text-slate-900">{formatPrice(order.total_amount)}</p>
              <Link
                to={`/store/order-success/${order.id}`}
                state={{ order }}
                className="font-semibold text-blue-700 hover:underline"
              >
                {order.payment_status === 'Paid' ? 'View order' : 'View order & payment'}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
