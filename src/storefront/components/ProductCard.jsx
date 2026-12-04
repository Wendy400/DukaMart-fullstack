
export default function ProductCard({ product }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

      {/* Product image */}
      <div className="flex h-48 items-center justify-center bg-slate-50">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain p-4"
          />
        ) : (
          <span className="text-5xl">📦</span>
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
            product.stock > 0
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}>
            {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <button
          disabled={product.stock <= 0}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Add to Cart
        </button>

      </div>
    </div>
  );
}
