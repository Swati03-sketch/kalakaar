import { apiRequest, queryString } from './client';

export async function getMyListing() {
  const result = await apiRequest('/api/artists/me');
  return result.data;
}

export async function createMyListing(listing) {
  const result = await apiRequest('/api/artists', { method: 'POST', body: listing });
  return result.data;
}

export async function updateMyListing(updates) {
  const result = await apiRequest('/api/artists/me', { method: 'PATCH', body: updates });
  return result.data;
}

export async function getMySellerBookings(filters = {}) {
  const result = await apiRequest(`/api/artists/me/bookings${queryString(filters)}`);
  return { bookings: result.data, pagination: result.pagination };
}

export async function getNotifications(filters = {}) {
  if (import.meta.env.DEV) {
    return { notifications: [], unreadCount: 0, pagination: { total: 0, page: 1, pageSize: 0, totalPages: 0 } };
  }

  const result = await apiRequest(`/api/notifications${queryString(filters)}`);
  return {
    notifications: result.data,
    unreadCount: result.unreadCount,
    pagination: result.pagination
  };
}

export async function markNotificationRead(notificationId) {
  const result = await apiRequest(`/api/notifications/${encodeURIComponent(notificationId)}/read`, {
    method: 'PATCH',
    body: {}
  });
  return result.data;
}
