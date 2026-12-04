
import { useNavigate } from 'react-router-dom';

export default function StoreNavbar() {
  const navigate = useNavigate();

  return (
    <header className="store-navbar">

      <input
        type="text"
        placeholder="Search for products..."
        className="store-search"
      />

      <div className="store-navbar-actions">

        <button
          className="store-cart-button"
          onClick={() => navigate('/store/cart')}
        >
          🛒
        </button>

        <div className="store-customer">
          <span className="customer-avatar">W</span>
          <span>Welcome, Customer</span>
        </div>

      </div>

    </header>
  );
}
