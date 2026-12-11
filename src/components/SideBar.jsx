import { NavLink, Link } from 'react-router-dom';
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  PackagePlus,
  Store,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const navigationItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Products', icon: Package, end: true },
  { to: '/products/new', label: 'Add product', icon: PackagePlus, end: true },
  { to: '/orders', label: 'Orders', icon: ClipboardList, end: true },
];

function SideBar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Link to="/" className="sidebar-brand">
          <span className="sidebar-brand-mark" aria-hidden="true">D</span>
          <span className="sidebar-brand-copy">
            <span className="sidebar-title">Duka<span>Mart</span></span>
            <span className="sidebar-sub">Admin workspace</span>
          </span>
        </Link>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-links" aria-label="Admin navigation">
          {navigationItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' active' : ''}`
              }
            >
              <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <Link to="/store" className="sidebar-store-link">
          <Store size={19} strokeWidth={1.9} aria-hidden="true" />
          <span>View storefront</span>
        </Link>
        <button
          type="button"
          className="sidebar-theme-toggle"
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
        >
          <LogOut size={19} strokeWidth={1.9} aria-hidden="true" />
          <span>Log out</span>
        </button>
        <ThemeToggle />
      </div>
    </aside>
  );
}

export default SideBar;
