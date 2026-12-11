
import { Link, useNavigate } from 'react-router-dom';
import { useCartContext } from '../../context/CartContext.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

export default function StoreNavbar({ searchTerm, onSearchChange }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cartCount } = useCartContext();
  const customerName = [user?.first_name, user?.last_name]
    .filter(Boolean)
    .join(' ') || user?.username;

  function handleSearchSubmit(event) {
    event.preventDefault();
    navigate('/store/shop');
  }

  return (
    <header className="flex min-h-20 items-center justify-between gap-5 px-5 md:px-8">

      <form className="store-search-form" role="search" onSubmit={handleSearchSubmit}>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search products..."
          aria-label="Search products"
          className="store-search"
        />
        <button type="submit" className="store-search-submit">
          Search
        </button>
      </form>

      <div className="flex items-center gap-5">

        {/* Shopping cart */}
        <button
          type="button"
          onClick={() => navigate('/store/cart')}
          className="relative text-2xl"
          aria-label={`Shopping cart with ${cartCount} items`}
        >
          🛒

          {cartCount > 0 && (
            <span className="absolute -right-3 -top-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
              {cartCount}
            </span>
          )}
        </button>

        {user ? (
          <div className="flex items-center gap-3">
            <Link to="/store/account" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-700 font-bold text-white">
                {(customerName || 'D').slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden text-sm font-medium text-slate-700 sm:block">
                Welcome, {customerName || 'Customer'}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/store', { replace: true });
              }}
              className="hidden text-sm font-semibold text-slate-600 hover:text-blue-700 sm:block"
            >
              Log out
            </button>
          </div>
        ) : (
          <Link to="/login" className="text-sm font-semibold text-blue-700 hover:underline">
            Log in
          </Link>
        )}

      </div>

    </header>
  );
}
