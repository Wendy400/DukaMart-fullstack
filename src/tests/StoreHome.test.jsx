import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CartProvider } from '../context/CartContext.jsx';
import Shop from '../storefront/pages/Shop.jsx';
import StoreHome from '../storefront/pages/StoreHome.jsx';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';

const mockProductContext = vi.hoisted(() => ({
  products: [
    {
      id: 1,
      name: 'Coffee maker',
      category: 'Home & Kitchen',
      description: 'A coffee maker',
      sku: 'HK-1',
      price: 2500,
      stock: 2,
    },
    {
      id: 2,
      name: 'Headphones',
      category: 'Electronics',
      description: 'Wireless headphones',
      sku: 'EL-1',
      price: 3500,
      stock: 2,
    },
  ],
}));

vi.mock('../context/ProductContext.jsx', () => ({
  useProductContext: () => ({
    ...mockProductContext,
    loading: false,
    error: null,
  }),
}));

const categories = ['Home & Kitchen', 'Electronics', 'Bags', 'Footwear'];

describe('StoreHome category cards', () => {
  it('links each category card to its matching shop filter and offers all products', () => {
    render(
      <MemoryRouter>
        <StoreHome />
      </MemoryRouter>
    );

    for (const category of categories) {
      expect(
        screen.getByRole('link', { name: new RegExp(category) })
      ).toHaveAttribute(
        'href',
        `/store/shop?category=${encodeURIComponent(category)}`
      );
    }

    expect(
      screen.getByRole('link', { name: /browse all products/i })
    ).toHaveAttribute('href', '/store/shop');
  });

  it('filters the shop to the category selected from a home card', () => {
    render(
      <CartProvider>
        <MemoryRouter initialEntries={['/store/shop?category=Home%20%26%20Kitchen']}>
          <Routes>
            <Route
              path="/store/shop"
              element={<Outlet context={{ searchTerm: '', setSearchTerm: vi.fn() }} />}
            >
              <Route index element={<Shop />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </CartProvider>
    );

    expect(screen.getByText('Coffee maker')).toBeInTheDocument();
    expect(screen.queryByText('Headphones')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Filter by category')).toHaveValue('Home & Kitchen');
  });
});
