import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from '../services/api.js';

describe('apiFetch', () => {
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('refreshes an expired access token and retries the request', async () => {
    localStorage.setItem('accessToken', 'expired-access');
    localStorage.setItem('refreshToken', 'valid-refresh');

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(
        JSON.stringify({ access: 'new-access' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      ))
      .mockResolvedValueOnce(new Response('[]', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const response = await apiFetch('/api/orders/mine/');

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer expired-access');
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ refresh: 'valid-refresh' });
    expect(fetchMock.mock.calls[2][1].headers.get('Authorization')).toBe('Bearer new-access');
    expect(localStorage.getItem('accessToken')).toBe('new-access');
  });
});
