
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { requestJson } from '../services/api.js';
import './Auth.css';

export default function Login() {

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Update form data when the user types
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit login details to Django
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    try {
      setLoading(true);

      const data = await requestJson(
        '/api/accounts/login/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        },
        'Invalid username or password.'
      );

      // Save authentication information through AuthContext
      login(data.user, data.access, data.refresh);

      // Redirect according to the user's role
      const destination = location.state?.from;
      const isStoreDestination =
        destination === '/store' || destination?.startsWith('/store/');
      const allowedDestination = isStoreDestination
        ? destination
        : data.user.role === 'admin'
          ? destination || '/'
          : '/store';
      navigate(allowedDestination, { replace: true });

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="auth-aside">
          <Link className="auth-brand" to="/store" aria-label="DukaMart home">
            <span className="auth-brand-mark" aria-hidden="true">D</span>
            <span>DukaMart</span>
          </Link>
          <div className="auth-aside-copy">
            <p className="auth-aside-eyebrow">Good to see you again</p>
            <h2>Your everyday shop, all in one place.</h2>
            <p>Sign in to pick up where you left off and enjoy a simpler way to shop.</p>
          </div>
          <p className="auth-aside-footer">Everything you need, closer to home.</p>
        </aside>

        <section className="auth-panel" aria-labelledby="login-heading">
          <header className="auth-heading">
            <h1 id="login-heading">Welcome back</h1>
            <p>Log in to your DukaMart account to continue.</p>
          </header>

          {error && (
            <p className="auth-message auth-message-error" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label htmlFor="login-username">Username</label>
              <input
                id="login-username"
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                autoComplete="username"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="auth-submit">
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="auth-switch">
            New to DukaMart?{' '}
            <Link to="/register" state={location.state} className="auth-text-link">
              Create an account
            </Link>
          </p>

          <Link to="/store" className="auth-guest-link">
            Continue browsing as a guest
          </Link>
        </section>
      </div>
    </main>
  );
}
