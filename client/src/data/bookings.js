const BOOKINGS_STORAGE_KEY = 'kalakaar_demo_bookings';

function getStoredBookings() {
  const storedBookings = localStorage.getItem(BOOKINGS_STORAGE_KEY);
  return storedBookings ? JSON.parse(storedBookings) : [];
}

export function saveBooking(booking) {
  const bookings = getStoredBookings();
  const nextBooking = {
    ...booking,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  };
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([...bookings, nextBooking]));
  return nextBooking;
}

export function getBookingsForUser(email) {
  const normalizedEmail = email.trim().toLowerCase();
  return getStoredBookings().filter(
    booking => booking.customerEmail.trim().toLowerCase() === normalizedEmail
  );
}

export function updateBookingStatus(id, status) {
  const bookings = getStoredBookings();
  const updatedBookings = bookings.map(booking =>
    booking.id === id ? { ...booking, status } : booking
  );
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updatedBookings));
}
