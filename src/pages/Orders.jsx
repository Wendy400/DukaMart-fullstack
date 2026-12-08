
import { useEffect, useState } from "react";

const ORDERS_API_URL = "http://127.0.0.1:8000/api/orders/list/";
const ORDER_STATUS_URL = "http://127.0.0.1:8000/api/orders/";

const statusOptions = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch all orders from Django
  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch(ORDERS_API_URL);

        if (!response.ok) {
          throw new Error("Failed to load orders.");
        }

        const data = await response.json();

        // Support both a normal list and a paginated response
        setOrders(Array.isArray(data) ? data : data.results || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  // Update an order's status in Django
  async function handleStatusChange(orderId, newStatus) {
    setUpdatingId(orderId);
    setError("");

    try {
      const response = await fetch(
        `${ORDER_STATUS_URL}${orderId}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update order status.");
      }

      // Update the displayed order after Django confirms success
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setUpdatingId(null);
    }
  }

  // Format order dates
  function formatDate(date) {
    return new Date(date).toLocaleString();
  }

  if (loading) {
    return <p className="p-6 text-slate-500">Loading orders...</p>;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          Orders Management
        </h1>
        <p className="text-slate-500 mt-2">
          View customer orders and manage their status.
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">
          {error}
        </p>
      )}

      {/* Order summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-slate-500">Total Orders</p>
          <h2 className="text-2xl font-bold mt-2">{orders.length}</h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-slate-500">Pending Orders</p>
          <h2 className="text-2xl font-bold mt-2">
            {orders.filter((order) => order.status === "Pending").length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-slate-500">Delivered Orders</p>
          <h2 className="text-2xl font-bold mt-2">
            {orders.filter((order) => order.status === "Delivered").length}
          </h2>
        </div>
      </div>

      {/* Orders list */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center shadow-sm">
          <p className="text-slate-500">No orders have been received yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex flex-col md:flex-row md:justify-between gap-4 border-b pb-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Order #{order.id}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {formatDate(order.created_at)}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor={`status-${order.id}`}
                    className="block text-sm font-medium text-slate-600 mb-1"
                  >
                    Order Status
                  </label>

                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(event) =>
                      handleStatusChange(order.id, event.target.value)
                    }
                    className="border rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  {updatingId === order.id && (
                    <p className="text-xs text-slate-500 mt-1">
                      Updating...
                    </p>
                  )}
                </div>
              </div>

              {/* Customer information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div>
                  <p className="text-sm text-slate-500">Customer</p>
                  <p className="font-medium">{order.customer_name}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Phone Number</p>
                  <p className="font-medium">{order.phone_number}</p>
                </div>

                <div className="md:col-span-2">
                  <p className="text-sm text-slate-500">Delivery Address</p>
                  <p className="font-medium">{order.delivery_address}</p>
                </div>
              </div>

              {/* Products ordered */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Items Ordered</h3>

                <div className="space-y-3">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-slate-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="font-medium">
                        KSh{" "}
                        {(
                          Number(item.price) * item.quantity
                        ).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between border-t mt-4 pt-4 font-bold">
                  <span>Order Total</span>
                  <span>
                    KSh {Number(order.total_amount).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
