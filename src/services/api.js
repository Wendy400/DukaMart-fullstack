const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export function apiUrl(path) {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function clearSavedAuthentication() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  window.dispatchEvent(new Event('dukamart:auth-expired'));
}

async function refreshAccessToken() {
  const refresh = localStorage.getItem('refreshToken');
  if (!refresh) return null;

  const response = await fetch(apiUrl('/api/accounts/token/refresh/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) return null;

  const data = await response.json();
  if (!data.access) return null;
  localStorage.setItem('accessToken', data.access);
  return data.access;
}

export async function apiFetch(path, options = {}) {
  const makeRequest = (accessToken) => {
    const headers = new Headers(options.headers);
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    return fetch(apiUrl(path), { ...options, headers });
  };

  const response = await makeRequest(localStorage.getItem('accessToken'));
  if (response.status !== 401 || path.includes('/token/refresh/')) {
    return response;
  }

  const accessToken = await refreshAccessToken();
  if (!accessToken) {
    if (localStorage.getItem('refreshToken')) clearSavedAuthentication();
    return response;
  }

  return makeRequest(accessToken);
}

function formatErrors(value) {
  if (Array.isArray(value)) return value.map(formatErrors).join(', ');
  if (value && typeof value === 'object') {
    if (typeof value.detail === 'string') return value.detail;
    return Object.entries(value)
      .map(([field, messages]) => `${field}: ${formatErrors(messages)}`)
      .join('; ');
  }
  return String(value);
}

export async function requestJson(path, options, fallbackMessage) {
  const response = await apiFetch(path, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(formatErrors(data) || fallbackMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}
