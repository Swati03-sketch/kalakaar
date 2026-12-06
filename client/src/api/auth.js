import { apiRequest } from './client';

export async function registerUser({ name, accountType }) {
  const result = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: { name, accountType }
  });
  return result.data;
}

export async function getAuthenticatedProfile() {
  const result = await apiRequest('/api/auth/me');
  return result.data;
}
