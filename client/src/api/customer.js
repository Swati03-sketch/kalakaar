import { apiRequest, queryString } from './client';

export async function getMyProfile() {
  const result = await apiRequest('/api/users/me');
  return result.data;
}

export async function updateMyProfile(updates) {
  const result = await apiRequest('/api/users/me', { method: 'PATCH', body: updates });
  return result.data;
}

export async function createBooking(booking) {
  const result = await apiRequest('/api/bookings', { method: 'POST', body: booking });
  return result.data;
}

export async function getMyBookings(filters = {}) {
  const result = await apiRequest(`/api/bookings/me${queryString(filters)}`);
  return { bookings: result.data, pagination: result.pagination };
}

export async function getBooking(bookingId) {
  const result = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}`);
  return result.data;
}

export async function updateBookingStatus(bookingId, status, cancellationReason = '') {
  const result = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: 'PATCH',
    body: { status, cancellationReason }
  });
  return result.data;
}
