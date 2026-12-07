
import { useNavigate } from 'react-router-dom';
import { useCartContext } from '../../context/CartContext.jsx';

export default function StoreNavbar() {
  const navigate = useNavigate();

  const { cartCount } = useCartContext();

  return (
    <header className="flex min-h-20 items-center justify-between gap-5 px-5 md:px-8">

      <input
        type="text"
        placeholder="Search for products..."
        className="w-2/3 max-w-xl rounded-xl bg-slate-100 px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      />

      <div className="flex items-center gap-5">

        {/* Shopping cart */}
        <button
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

        {/* Customer profile */}
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-700 font-bold text-white">
            W
          </span>

          <span className="hidden text-sm font-medium text-slate-700 sm:block">
            Welcome, Customer
          </span>
        </div>

      </div>

    </header>
  );
}
