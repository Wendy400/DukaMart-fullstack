import { NavLink } from 'react-router-dom';

export default function StoreSidebar() {
  return (
    <aside className="store-sidebar">

      <h2 className="store-logo">
        Duka<span>Mart</span>
      </h2>

      <nav className="store-nav">
        <NavLink to="/store" end>
          <span>⌂</span> Home
        </NavLink>

        <NavLink to="/store/shop">
          <span>▦</span> Shop
        </NavLink>

        <NavLink to="/store/cart">
          <span>🛒</span> Cart
        </NavLink>

        <NavLink to="/store/orders">
          <span>▣</span> Orders
        </NavLink>

        <NavLink to="/store/account">
          <span>♙</span> Account
        </NavLink>

        <NavLink to="/store/contact">
          <span>☏</span> Contact
        </NavLink>
      </nav>

      <div className="store-sidebar-footer">
        <p>🚚 Free Delivery</p>
        <small>On orders above KSh 2,000</small>
        <p>© 2026 DukaMart</p>
        <small>Shop Smart. Live Better.</small>
      </div>

    </aside>
  );
}
