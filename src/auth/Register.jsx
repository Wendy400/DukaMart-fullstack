
import { useState } from 'react';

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
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-10">

            <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-lg">

                <h1 className="mb-2 text-center text-3xl font-bold text-blue-700">
                    Create Your Account
                </h1>

                <p className="mb-8 text-center text-slate-500">
                    Join DukaMart and start shopping.
                </p>
                {message && (
                    <p className="mb-4 rounded-lg bg-green-100 p-3 text-sm text-green-700">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <input
                            type="text"
                            name="first_name"
                            placeholder="First Name"
                            value={formData.first_name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border p-3"
                        />

                        <input
                            type="text"
                            name="last_name"
                            placeholder="Last Name"
                            value={formData.last_name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border p-3"
                        />

                    </div>

                    <input
                        type="text"
                        name="username"
                        placeholder="Username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border p-3"
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border p-3"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border p-3"
                    />

                    <input
                        type="password"
                        name="password2"
                        placeholder="Confirm Password"
                        value={formData.password2}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border p-3"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>

                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                    Already have an account?{' '}
                    <a href="/login" className="font-semibold text-blue-600 hover:underline">
                        Login
                    </a>
                </p>

            </div>

        </div>
    );
}
