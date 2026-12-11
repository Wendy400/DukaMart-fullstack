import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';

export default function CustomerAccount() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/store', { replace: true });
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900">Your account</h1>
        <p className="mt-2 text-slate-500">Manage your DukaMart sign-in and orders.</p>
      </header>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <dl className="space-y-4">
          <div>
            <dt className="text-sm text-slate-500">Name</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {[user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Username</dt>
            <dd className="mt-1 font-semibold text-slate-900">{user?.username}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Email</dt>
            <dd className="mt-1 font-semibold text-slate-900">{user?.email}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          <Link to="/store/orders" className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700">
            View your orders
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Log out
          </button>
        </div>
      </div>
    </section>
  );
}
