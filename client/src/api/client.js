import { auth } from '../firebase';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '' : 'https://kalakaar-2.onrender.com')
).replace(/\/+$/, '');

export async function apiRequest(path, { method = 'GET', body, authenticated = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (authenticated) {
    await auth.authStateReady();
    if (!auth.currentUser) throw new Error('Please log in to continue.');
    headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export function queryString(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }
  const encoded = query.toString();
  return encoded ? `?${encoded}` : '';
}
