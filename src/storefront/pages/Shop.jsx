
import { useProductContext } from '../../context/ProductContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const { products, loading, error } = useProductContext();

  if (loading) {
    return (
      <p className="py-10 text-center text-slate-500">
        Loading products...
      </p>
    );
  }

  if (error) {
    return (
      <p className="py-10 text-center text-red-600">
        {error}
      </p>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Shop Our Products
        </h1>

        <p className="mt-2 text-slate-500">
          Discover quality products at great prices.
        </p>
      </div>

      {/* Product count */}
      <p className="text-sm text-slate-500">
        Showing {products.length} products
      </p>

      {/* Product catalogue */}
      {products.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-slate-500">
            No products available at the moment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      )}

    </div>
  );
}
