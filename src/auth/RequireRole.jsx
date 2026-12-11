import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function RequireRole({ role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (role !== 'authenticated' && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/' : '/store'} replace />;
  }

  return <Outlet />;
}
