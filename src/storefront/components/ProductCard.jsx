
import { useCartContext } from '../../context/CartContext.jsx';

export default function ProductCard({ product }) {

  const { addToCart, cartItems } = useCartContext();

  // Check whether this product is already in the cart
  const cartItem = cartItems.find(
    (item) => String(item.id) === String(product.id)
  );

  const quantityInCart = cartItem ? cartItem.quantity : 0;

  const isOutOfStock = Number(product.stock) <= 0;

  const isMaxQuantityReached =
    quantityInCart >= Number(product.stock);

  function handleAddToCart() {
    addToCart(product);
  }

  return (
    <div className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

      {/* Product image */}
      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className={`h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 ${
              isOutOfStock ? 'opacity-60 grayscale' : ''
            }`}
          />
        ) : (
          <span className={`text-5xl ${isOutOfStock ? 'opacity-60 grayscale' : ''}`}>📦</span>
        )}
        {isOutOfStock && (
          <span
            role="status"
            className="absolute left-3 top-3 rounded-full bg-red-700 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow"
          >
            Out of Stock
          </span>
        )}
      </div>

      {/* Product information */}
      <div className="p-5">

        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-600">
          {product.category}
        </p>

        <h3 className="mb-2 font-bold text-slate-800">
          {product.name}
        </h3>

        <p className="mb-3 line-clamp-2 text-sm text-slate-500">
          {product.description || 'No description available.'}
        </p>

        <div className="mb-4 flex items-center justify-between">
          <span className="text-lg font-extrabold text-slate-900">
            KSh {Number(product.price).toLocaleString('en-KE')}
          </span>

          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isOutOfStock
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
          }`}>
            {isOutOfStock ? 'Out of Stock' : 'In Stock'}
          </span>
        </div>

        {/* Add to cart button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isMaxQuantityReached}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isOutOfStock
            ? 'Out of Stock'
            : isMaxQuantityReached
              ? 'Maximum Quantity Reached'
              : '🛒 Add to Cart'}
        </button>

      </div>
    </div>
  );
}
