import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Login from '../auth/Login.jsx';

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  requestJson: vi.fn(),
}));

vi.mock('../auth/AuthContext.jsx', () => ({
  useAuth: () => ({ login: mocks.login }),
}));

vi.mock('../services/api.js', () => ({
  requestJson: mocks.requestJson,
}));

function renderLogin(from) {
  return render(
    <MemoryRouter initialEntries={[{
      pathname: '/login',
      state: { from },
    }]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/store/checkout" element={<p>Checkout page</p>} />
        <Route path="/" element={<p>Admin dashboard</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Login redirect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns an admin to the requested storefront page', async () => {
    mocks.requestJson.mockResolvedValue({
      user: { role: 'admin', username: 'admin' },
      access: 'access-token',
      refresh: 'refresh-token',
    });
    const user = userEvent.setup();

    renderLogin('/store/checkout');
    await user.type(screen.getByLabelText('Username'), 'admin');
    await user.type(screen.getByLabelText('Password'), 'password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Checkout page')).toBeInTheDocument();
    expect(mocks.login).toHaveBeenCalledOnce();
  });
});
