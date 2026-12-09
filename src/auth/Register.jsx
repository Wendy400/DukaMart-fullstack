
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Auth.css';

export default function Register() {

    // Store the information entered by the customer
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        password: '',
        password2: '',
    });

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Update form data whenever the customer types
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Handle form submission

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        if (formData.password !== formData.password2) {
            setError('Passwords do not match.');
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                'http://127.0.0.1:8000/api/accounts/register/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = Object.entries(data)
                    .map(([field, errors]) => {
                        return `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`;
                    })
                    .join(' | ');

                throw new Error(errorMessage || 'Registration failed.');
            }

            setMessage('Account created successfully! You can now log in.');

            setFormData({
                first_name: '',
                last_name: '',
                username: '',
                email: '',
                password: '',
                password2: '',
            });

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
                        <p className="auth-aside-eyebrow">Make yourself at home</p>
                        <h2>Everyday shopping, made a little easier.</h2>
                        <p>Create an account to find your favorites and keep your shopping in one place.</p>
                    </div>
                    <p className="auth-aside-footer">Everything you need, closer to home.</p>
                </aside>

                <section className="auth-panel" aria-labelledby="register-heading">
                    <header className="auth-heading">
                        <h1 id="register-heading">Create your account</h1>
                        <p>Join DukaMart and get started with a few details.</p>
                    </header>

                    {message && (
                        <p className="auth-message auth-message-success" role="status">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="auth-message auth-message-error" role="alert">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="auth-form-row">
                            <div className="auth-field">
                                <label htmlFor="register-first-name">First name</label>
                                <input
                                    id="register-first-name"
                                    type="text"
                                    name="first_name"
                                    placeholder="First name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    autoComplete="given-name"
                                    required
                                />
                            </div>
                            <div className="auth-field">
                                <label htmlFor="register-last-name">Last name</label>
                                <input
                                    id="register-last-name"
                                    type="text"
                                    name="last_name"
                                    placeholder="Last name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    autoComplete="family-name"
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-username">Username</label>
                            <input
                                id="register-username"
                                type="text"
                                name="username"
                                placeholder="Choose a username"
                                value={formData.username}
                                onChange={handleChange}
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-email">Email address</label>
                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="auth-form-row">
                            <div className="auth-field">
                                <label htmlFor="register-password">Password</label>
                                <input
                                    id="register-password"
                                    type="password"
                                    name="password"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>
                            <div className="auth-field">
                                <label htmlFor="register-password-confirm">Confirm password</label>
                                <input
                                    id="register-password-confirm"
                                    type="password"
                                    name="password2"
                                    placeholder="Repeat password"
                                    value={formData.password2}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="auth-submit"
                        >
                            {loading ? 'Creating account...' : 'Create account'}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?{' '}
                        <Link to="/login" className="auth-text-link">Log in</Link>
                    </p>
                </section>
            </div>
        </main>
    );
}
