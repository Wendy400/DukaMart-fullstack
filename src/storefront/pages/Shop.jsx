
import { useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { useProductContext } from '../../context/ProductContext.jsx';
import CategoryFilter from '../../components/CategoryFilter.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const { products, loading, error } = useProductContext();
  const { searchTerm, setSearchTerm } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'All';
  const [stockFilter, setStockFilter] = useState('all');

  function handleCategoryChange(category) {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      if (category === 'All') {
        nextParams.delete('category');
      } else {
        nextParams.set('category', category);
      }
      return nextParams;
    });
  }

  const categories = [...new Set(
    products
      .map((product) => product.category?.trim())
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase();
  const filteredProducts = products.filter((product) => {
    const searchableFields = [
      product.name,
      product.category,
      product.description,
      product.sku,
    ];
    const matchesSearch = searchableFields.some((field) =>
      String(field ?? '').toLocaleLowerCase().includes(normalizedSearchTerm)
    );
    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    const inStock = Number(product.stock) > 0;
    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'in-stock' && inStock) ||
      (stockFilter === 'out-of-stock' && !inStock);

    return matchesSearch && matchesCategory && matchesStock;
  });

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

      <div className="store-product-controls">
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
        />

        <label className="store-stock-filter">
          <span className="sr-only">Filter by stock availability</span>
          <select
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
            aria-label="Filter by stock availability"
          >
            <option value="all">All availability</option>
            <option value="in-stock">In stock</option>
            <option value="out-of-stock">Out of stock</option>
          </select>
        </label>

        <p className="store-product-count" aria-live="polite">
          Showing {filteredProducts.length} of {products.length} products
        </p>
      </div>

      {/* Product catalogue */}
      {products.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-slate-500">
            No products available at the moment.
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-800">No matching products found.</p>
          <p className="mt-2 text-sm text-slate-500">
            Try a different search or adjust your filters.
          </p>
          <button
            type="button"
            className="mt-4 font-semibold text-blue-700 hover:text-blue-800"
            onClick={() => {
              setSearchTerm('');
              handleCategoryChange('All');
              setStockFilter('all');
            }}
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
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
