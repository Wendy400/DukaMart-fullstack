
import { Link } from 'react-router-dom';
import { useCartContext } from '../../context/CartContext';

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useCartContext();

  // Format prices in Kenyan Shillings.
  const formatPrice = (price) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(price);

  // Display a message when the cart is empty.
  if (cartItems.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="mb-4 text-6xl">🛒</div>

        <h2 className="mb-2 text-2xl font-bold text-slate-800">
          Your cart is empty
        </h2>

        <p className="mb-6 text-slate-500">
          You haven't added any products yet.
        </p>

        <Link
          to="/store/shop"
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Shopping Cart
        </h1>
        <p className="mt-1 text-slate-500">
          Review your selected products before checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Cart products */}
        <div className="space-y-4 lg:col-span-2">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              {/* Product image */}
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-3xl">📦</span>
                )}
              </div>

              {/* Product details */}
              <div className="flex-1">
                <h3 className="font-semibold text-slate-800">
                  {item.name}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {item.category}
                </p>

                <p className="mt-2 font-bold text-blue-600">
                  {formatPrice(Number(item.price))}
                </p>
              </div>

              {/* Quantity controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    updateQuantity(item.id, item.quantity - 1)
                  }
                  disabled={item.quantity <= 1}
                  className="h-8 w-8 rounded-md border border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  -
                </button>

                <span className="min-w-6 text-center font-semibold">
                  {item.quantity}
                </span>

                <button
                  onClick={() =>
                    updateQuantity(item.id, item.quantity + 1)
                  }
                  disabled={item.quantity >= Number(item.stock)}
                  className="h-8 w-8 rounded-md border border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>

              {/* Subtotal and remove */}
              <div className="text-right">
                <p className="font-bold text-slate-800">
                  {formatPrice(Number(item.price) * item.quantity)}
                </p>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="mt-2 text-sm text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-slate-800">
            Order Summary
          </h2>

          <div className="flex justify-between border-b border-slate-200 pb-4 text-sm">
            <span className="text-slate-500">
              Items ({cartCount})
            </span>
            <span className="font-semibold">
              {formatPrice(cartTotal)}
            </span>
          </div>

          <div className="flex justify-between py-4">
            <span className="font-semibold text-slate-800">
              Total
            </span>
            <span className="text-xl font-bold text-blue-600">
              {formatPrice(cartTotal)}
            </span>
          </div>

          <Link
            to="/store/checkout"
            className="block w-full text-center bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Proceed to Checkout
          </Link>

          <Link
            to="/store/shop"
            className="mt-4 block text-center text-sm font-medium text-blue-600 hover:underline"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
