import { apiRequest, queryString } from './client';
import { artists as demoArtists } from '../data/artists';
import {
  getBookingById,
  getBookingsForUser,
  saveBooking,
  updateBookingStatus as updateDemoBookingStatus
} from '../data/bookings';

const useDemoData = import.meta.env.DEV;
const AUTH_STORAGE_KEY = 'kalakaar_user';

function getDemoUser() {
  const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
  return storedUser ? JSON.parse(storedUser) : null;
}

function saveDemoUser(user) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  return user;
}

export async function getMyProfile() {
  if (useDemoData) return getDemoUser();

  const result = await apiRequest('/api/users/me');
  return result.data;
}

export async function updateMyProfile(updates) {
  if (useDemoData) return saveDemoUser({ ...getDemoUser(), ...updates });

  const result = await apiRequest('/api/users/me', { method: 'PATCH', body: updates });
  return result.data;
}

export async function createBooking(booking, customerEmail) {
  if (useDemoData) {
    const artist = demoArtists.find(item => item.id === booking.artistId);
    const service = artist?.services.find(item => item.id === booking.serviceId);
    if (!artist || !service) throw new Error('Artist or service not found.');

    return saveBooking({
      artistId: artist.id,
      artistName: artist.name,
      artist: { id: artist.id, name: artist.name },
      service: { id: service.id, name: service.name, price: service.price },
      bookingDate: booking.date,
      timeSlot: booking.timeSlot,
      location: booking.location,
      notes: booking.notes,
      customer: {
        name: booking.contactName,
        email: customerEmail || '',
        phone: booking.contactPhone
      },
      customerEmail: customerEmail || '',
      status: 'requested',
      price: service.price,
      isDemo: true
    });
  }

  const result = await apiRequest('/api/bookings', { method: 'POST', body: booking });
  return result.data;
}

export async function getMyBookings(filters = {}) {
  if (useDemoData) {
    const allBookings = getBookingsForUser(getDemoUser()?.email);
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Number(filters.limit) || allBookings.length || 1);
    const offset = (page - 1) * limit;
    return {
      bookings: allBookings.slice(offset, offset + limit),
      pagination: {
        total: allBookings.length,
        page,
        pageSize: limit,
        totalPages: Math.ceil(allBookings.length / limit)
      }
    };
  }

  const result = await apiRequest(`/api/bookings/me${queryString(filters)}`);
  return { bookings: result.data, pagination: result.pagination };
}

export async function getBooking(bookingId) {
  if (useDemoData) {
    const booking = getBookingById(bookingId);
    if (!booking) throw new Error('Booking not found.');
    return booking;
  }

  const result = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}`);
  return result.data;
}

export async function updateBookingStatus(bookingId, status, cancellationReason = '') {
  if (useDemoData) {
    const booking = updateDemoBookingStatus(bookingId, status);
    if (!booking) throw new Error('Booking not found.');
    return booking;
  }

  const result = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: 'PATCH',
    body: { status, cancellationReason }
  });
  return result.data;
}
