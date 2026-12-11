import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from '../pages/Home.jsx';

const mockContext = vi.hoisted(() => ({
  products: [],
  brands: [],
}));

vi.mock('../context/ProductContext.jsx', () => ({
  useProductContext: () => mockContext,
}));

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
}

describe('Home page', () => {
  beforeEach(() => {
    mockContext.products = [];
    mockContext.brands = [];
  });

  it('renders the hero heading with the brand name', () => {
    renderHome();
    expect(
      screen.getByRole('heading', { level: 1, name: /welcome to dukamart/i })
    ).toBeInTheDocument();
  });

  it('renders the hero description text', () => {
    renderHome();
    expect(
      screen.getByText(/your control center for dukamart online store/i)
    ).toBeInTheDocument();
  });

  it('renders the "Manage products" and "Add a product" links', () => {
    renderHome();
    expect(
      screen.getByRole('link', { name: /manage products/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /add a product/i })
    ).toBeInTheDocument();
  });

  it('shows the products count from context', () => {
    mockContext.products = [{ id: 1 }, { id: 2 }, { id: 3 }];
    renderHome();
    const stat = screen.getByText('Total Products').parentElement;
    expect(stat).toHaveTextContent('3');
  });

  it('shows the total stock from context', () => {
    mockContext.products = [{ id: 1, stock: 5 }, { id: 2, stock: 7 }];
    renderHome();
    const stat = screen.getByText('Total Stock').parentElement;
    expect(stat).toHaveTextContent('12');
  });

  it('shows zero counts when context is empty', () => {
    renderHome();
    const productsStat = screen.getByText('Total Products').parentElement;
    const stockStat = screen.getByText('Total Stock').parentElement;
    expect(productsStat).toHaveTextContent('0');
    expect(stockStat).toHaveTextContent('0');
  });

  it('renders the features section heading', () => {
    renderHome();
    expect(
      screen.getByRole('heading', { level: 2, name: /what you can do here/i })
    ).toBeInTheDocument();
  });

  it('renders one feature card per FEATURES entry', () => {
    renderHome();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
  });
});
