import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RequireRole from '../auth/RequireRole.jsx';

const authState = vi.hoisted(() => ({ user: null }));

vi.mock('../auth/AuthContext.jsx', () => ({
  useAuth: () => ({ user: authState.user }),
}));

function renderProtectedPage(role) {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route element={<RequireRole role={role} />}>
          <Route path="/protected" element={<p>Protected content</p>} />
        </Route>
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/" element={<p>Admin dashboard</p>} />
        <Route path="/store" element={<p>Storefront home</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('RequireRole', () => {
  beforeEach(() => {
    authState.user = null;
  });

  it('sends signed-out visitors to login', () => {
    renderProtectedPage('admin');
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('keeps customers out of admin pages', () => {
    authState.user = { role: 'customer' };
    renderProtectedPage('admin');
    expect(screen.getByText('Storefront home')).toBeInTheDocument();
  });

  it('renders the page for a user with the required role', () => {
    authState.user = { role: 'admin' };
    renderProtectedPage('admin');
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  it('allows admins to use authenticated storefront pages', () => {
    authState.user = { role: 'admin' };
    renderProtectedPage('authenticated');
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });
});
