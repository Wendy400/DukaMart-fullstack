
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createOrder } from "../../services/orderApi";
import { useCartContext } from "../../context/CartContext";
import { useAuth } from "../../auth/AuthContext.jsx";

export default function Checkout() {
    const { cartItems, cartTotal, clearCart } = useCartContext();
    const { user } = useAuth();
    const navigate = useNavigate();

    // Store the customer's information
    const [formData, setFormData] = useState({
        customer_name: [user?.first_name, user?.last_name].filter(Boolean).join(" "),
        phone_number: "",
        delivery_address: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Handle changes in the form inputs
    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((currentData) => ({
            ...currentData,
            [name]: value,
        }));
    }



    async function handleSubmit(event) {
        event.preventDefault();

        setLoading(true);
        setError("");

        // Prepare the order data for Django
        const orderData = {
            ...formData,
            items: cartItems.map((item) => ({
                product_id: item.id,
                quantity: item.quantity,
            })),
        };

        try {
            // Send the order to Django
            const newOrder = await createOrder(orderData);

            // Only clear the cart after successful order creation
            clearCart();

            // Navigate to the order page, where the customer can start payment.
            navigate(`/store/order-success/${newOrder.id}`, {
                state: { order: newOrder },
            });

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-5xl mx-auto p-6">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">
                Checkout
            </h1>

            <p className="text-slate-500 mb-8">
                Enter your delivery details. You can confirm payment securely with M-Pesa next.
            </p>

            {cartItems.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center shadow-sm">
                    <h2 className="text-xl font-semibold mb-3">
                        Your cart is empty
                    </h2>

                    <Link
                        to="/store/shop"
                        className="text-blue-600 font-medium hover:underline"
                    >
                        Continue Shopping
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* Customer details form */}
                    <form onSubmit={handleSubmit}
                        className="bg-white p-6 rounded-xl shadow-sm space-y-5">
                        <h2 className="text-xl font-semibold text-slate-800">
                            Delivery Information
                        </h2>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="customer_name"
                                value={formData.customer_name}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter your full name"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone_number"
                                value={formData.phone_number}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="0712345678"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Delivery Address
                            </label>

                            <textarea
                                name="delivery_address"
                                value={formData.delivery_address}
                                onChange={handleChange}
                                required
                                rows="4"
                                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter your delivery location"
                            />
                        </div>
                        {error && (
                            <p className="text-red-600 bg-red-50 p-3 rounded-lg">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading || cartItems.length === 0}
                            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Placing order..." : "Place order & continue"}
                        </button>

                    </form>

                    {/* Order summary */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h2 className="text-xl font-semibold text-slate-800 mb-5">
                            Order Summary
                        </h2>

                        {cartItems.map((item) => (
                            <div
                                key={item.id}
                                className="flex justify-between gap-4 py-3 border-b"
                            >
                                <div>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-slate-500">
                                        Quantity: {item.quantity}
                                    </p>
                                </div>

                                <p className="font-medium">
                                    KSh{" "}
                                    {(Number(item.price) * item.quantity).toLocaleString()}
                                </p>
                            </div>
                        ))}

                        <div className="flex justify-between font-bold text-lg mt-6">
                            <span>Total</span>
                            <span>
                                KSh {Number(cartTotal).toLocaleString()}
                            </span>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}
