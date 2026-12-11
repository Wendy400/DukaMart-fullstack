import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CartProvider } from '../context/CartContext.jsx';
import ProductCard from '../storefront/components/ProductCard.jsx';

function renderProductCard(stock) {
  return render(
    <CartProvider>
      <ProductCard
        product={{
          id: 1,
          name: 'Coffee',
          category: 'Drinks',
          price: 250,
          stock,
          image: 'https://example.com/coffee.jpg',
        }}
      />
    </CartProvider>
  );
}

describe('ProductCard stock status', () => {
  it('clearly marks depleted products and disables adding them to the cart', () => {
    renderProductCard(0);

    expect(screen.getByRole('status')).toHaveTextContent('Out of Stock');
    expect(
      screen.getByRole('button', { name: 'Out of Stock' })
    ).toBeDisabled();
  });

  it('keeps available products marked in stock and purchasable', () => {
    renderProductCard(2);

    expect(screen.getByText('In Stock')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /add to cart/i })
    ).toBeEnabled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
