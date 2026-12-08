
import { Link, useLocation } from "react-router-dom";

export default function OrderSuccess() {
  const location = useLocation();

  // Retrieve the order passed from the checkout page
  const order = location.state?.order;

  // Handle cases where someone opens this page directly
  if (!order) {
    return (
      <div className="max-w-3xl mx-auto p-8 text-center">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">
          No order information found
        </h1>

        <Link
          to="/store/shop"
          className="text-blue-600 hover:underline"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">

      {/* Success message */}
      <div className="bg-white rounded-2xl shadow-sm p-8 text-center mb-6">

        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
          ✓
        </div>

        <h1 className="text-3xl font-bold text-slate-800 mb-3">
          Order Placed Successfully!
        </h1>

        <p className="text-slate-500">
          Thank you for shopping with DukaMart.
          Your order has been received.
        </p>

        <p className="mt-4 font-semibold text-blue-600">
          Order Number: #{order.id}
        </p>
      </div>

      {/* Customer information */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          Delivery Information
        </h2>

        <div className="space-y-2 text-slate-600">
          <p>
            <span className="font-medium text-slate-800">Name: </span>
            {order.customer_name}
          </p>

          <p>
            <span className="font-medium text-slate-800">Phone: </span>
            {order.phone_number}
          </p>

          <p>
            <span className="font-medium text-slate-800">Address: </span>
            {order.delivery_address}
          </p>
        </div>
      </div>

      {/* Ordered products */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          Order Summary
        </h2>

        <div className="space-y-4">
          {order.items?.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center border-b pb-3"
            >
              <div>
                <p className="font-medium text-slate-800">
                  {item.product_name}
                </p>

                <p className="text-sm text-slate-500">
                  Quantity: {item.quantity}
                </p>
              </div>

              <p className="font-medium">
                KSh {(
                  Number(item.price) * item.quantity
                ).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-between mt-6 text-lg font-bold">
          <span>Total Amount</span>

          <span className="text-blue-600">
            KSh {Number(order.total_amount).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Order status */}
      <div className="bg-blue-50 rounded-xl p-5 mb-6">
        <p className="font-semibold text-slate-800">
          Order Status
        </p>

        <p className="text-blue-700 mt-1">
          {order.status}
        </p>
      </div>

      {/* Continue shopping */}
      <Link
        to="/store/shop"
        className="block w-full text-center bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
      >
        Continue Shopping
      </Link>

    </div>
  );
}
