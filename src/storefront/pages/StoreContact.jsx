import { Link } from 'react-router-dom';

const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL;

export default function StoreContact() {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900">Contact DukaMart</h1>
        <p className="mt-2 text-slate-500">We’re here to help with your shopping and orders.</p>
      </header>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {supportEmail ? (
          <>
            <h2 className="font-bold text-slate-900">Get in touch</h2>
            <p className="mt-2 text-slate-600">
              Email our support team and include your order number if you need help with a purchase.
            </p>
            <a
              href={`mailto:${supportEmail}`}
              className="mt-4 inline-block font-semibold text-blue-700 hover:underline"
            >
              {supportEmail}
            </a>
          </>
        ) : (
          <>
            <h2 className="font-bold text-slate-900">Need help with an order?</h2>
            <p className="mt-2 text-slate-600">
              Review your order details and payment progress from your account.
            </p>
            <Link to="/store/orders" className="mt-4 inline-block font-semibold text-blue-700 hover:underline">
              Go to your orders
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
