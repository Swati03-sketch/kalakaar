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
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) return [];
  return getStoredBookings().filter(
    booking => String(booking.customerEmail || '').trim().toLowerCase() === normalizedEmail
  );
}

export function getBookingsForArtist({ artistId, name }) {
  const normalizedName = String(name || '').trim().toLowerCase();
  return getStoredBookings().filter(booking =>
    artistId
      ? booking.artistId === artistId
      : String(booking.artistName || '').trim().toLowerCase() === normalizedName
  );
}

export function getBookingById(id) {
  return getStoredBookings().find(booking => booking.id === id) || null;
}

export function ensureDemoBookingsForArtist(artist) {
  const bookings = getStoredBookings();
  const artistBookings = getBookingsForArtist(artist);
  if (artistBookings.some(booking => booking.isDemo)) {
    return artistBookings;
  }

  const now = new Date();
  const dateAfter = days => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const createAt = daysAgo => {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString();
  };
  const artistKey = artist.artistId ||
    artist.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') ||
    'artist';
  const demoBookings = [
    {
      id: `demo-${artistKey}-request`,
      customerName: 'Aanya Sharma',
      customerEmail: 'aanya@example.com',
      customerPhone: '9000000001',
      address: 'M.I. Road',
      city: 'Jaipur',
      postalCode: '302001',
      bookingDate: dateAfter(7),
      notes: '',
      status: 'requested',
      createdAt: createAt(0)
    },
    {
      id: `demo-${artistKey}-confirmed`,
      customerName: 'Rohan Mehta',
      customerEmail: 'rohan@example.com',
      customerPhone: '9000000002',
      address: 'Bandra West',
      city: 'Mumbai',
      postalCode: '400050',
      bookingDate: dateAfter(12),
      notes: '',
      status: 'confirmed',
      createdAt: createAt(2)
    },
    {
      id: `demo-${artistKey}-completed`,
      customerName: 'Diya Kapoor',
      customerEmail: 'diya@example.com',
      customerPhone: '9000000003',
      address: 'C-Scheme',
      city: 'Jaipur',
      postalCode: '302001',
      bookingDate: dateAfter(-14),
      notes: '',
      status: 'completed',
      createdAt: createAt(16)
    }
  ].map(booking => ({
    ...booking,
    artistId: artist.artistId,
    artistName: artist.name,
    workTitle: 'Demo booking',
    price: artist.artistPrice ?? 2500,
    isDemo: true
  }));

  localStorage.setItem(
    BOOKINGS_STORAGE_KEY,
    JSON.stringify([...bookings, ...demoBookings])
  );
  return getBookingsForArtist(artist);
}

export function updateBookingStatus(id, status) {
  const bookings = getStoredBookings();
  const updatedBookings = bookings.map(booking =>
    booking.id === id ? { ...booking, status } : booking
  );
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updatedBookings));
  return updatedBookings.find(booking => booking.id === id) || null;
}
