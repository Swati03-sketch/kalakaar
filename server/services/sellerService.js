const { db } = require('../config/firebase');
const marketplaceService = require('./marketplaceService');
const { writeBookingNotification } = require('./notificationService');

const sellerFields = ['sellerId', 'sellerUid', 'artistId', 'artistUid', 'providerId'];
const activeBookingStatuses = new Set(['requested', 'confirmed']);
const asMillis = (value) => {
  if (value && typeof value.toMillis === 'function') return value.toMillis();
  const date = value instanceof Date ? value : typeof value === 'string' || typeof value === 'number' ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date.getTime() : 0;
};
const asIso = (value) => {
  if (value && typeof value.toDate === 'function') return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return value || null;
};

function hasListing(profile) {
  return Boolean(profile.artistListingCreatedAt || profile.listingStatus || profile.businessName || profile.businessTitle
    || profile.categories || profile.serviceCategories || profile.categoryIds || profile.category);
}

async function getMyListing(uid) {
  const ref = db.collection('users').doc(uid);
  const snapshot = await ref.get();
  if (!snapshot.exists || !hasListing(snapshot.data())) return null;
  return marketplaceService.getArtistDetails(uid);
}

async function getMyPortfolio(uid) {
  const profileRef = db.collection('users').doc(uid);
  const snapshot = await profileRef.get();
  if (!snapshot.exists || snapshot.data().role !== 'seller' || snapshot.data().isDeleted) return null;
  const portfolioSnapshot = await profileRef.collection('portfolio').get();
  return portfolioSnapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

async function addPortfolioItem(uid, fields) {
  const profileRef = db.collection('users').doc(uid);
  const snapshot = await profileRef.get();
  if (!snapshot.exists) return { error: 'SELLER_PROFILE_NOT_FOUND' };
  const profile = snapshot.data();
  if (profile.role !== 'seller' || profile.isDeleted || !['active', 'pending'].includes(profile.status)) {
    return { error: 'SELLER_NOT_ALLOWED' };
  }

  const now = new Date().toISOString();
  const item = { ...fields, status: 'active', createdAt: now, updatedAt: now };
  const itemRef = await profileRef.collection('portfolio').add(item);
  return { item: { id: itemRef.id, ...item } };
}

async function createListing(uid, fields) {
  const ref = db.collection('users').doc(uid);
  const now = new Date().toISOString();
  let duplicate = false;
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) {
      const error = new Error('Seller profile not found');
      error.code = 'SELLER_PROFILE_NOT_FOUND';
      throw error;
    }
    const profile = snapshot.data();
    if (profile.role !== 'seller' || profile.status !== 'active' || profile.isDeleted || profile.isApproved === false || profile.approved === false) {
      const error = new Error('Only approved active sellers can create listings');
      error.code = 'SELLER_NOT_APPROVED';
      throw error;
    }
    if (hasListing(profile)) { duplicate = true; return; }
    transaction.update(ref, {
      ...fields,
      listingStatus: 'active',
      artistListingCreatedAt: now,
      updatedAt: now
    });
  });
  if (duplicate) return { duplicate: true };
  return { listing: await getMyListing(uid) };
}

async function updateListing(uid, fields) {
  const ref = db.collection('users').doc(uid);
  const snapshot = await ref.get();
  if (!snapshot.exists || !hasListing(snapshot.data())) return null;
  const profile = snapshot.data();
  if (profile.role !== 'seller' || profile.status !== 'active' || profile.isDeleted || profile.isApproved === false || profile.approved === false) return null;
  await ref.update({ ...fields, updatedAt: new Date().toISOString() });
  return getMyListing(uid);
}

function serializeBooking(id, booking) {
  const customer = booking.customer && typeof booking.customer === 'object' ? booking.customer : {};
  const service = booking.service && typeof booking.service === 'object' ? booking.service : {};
  const date = booking.bookingDate || booking.date || booking.scheduledAt || null;
  const slot = booking.timeSlot || booking.slot || null;
  return {
    id,
    customer: {
      name: booking.customerName || customer.name || customer.displayName || booking.clientName || '',
      profileImage: customer.profileImage || customer.photoURL || booking.customerProfileImage || ''
    },
    service: {
      id: booking.serviceId || service.id || '',
      name: booking.serviceName || service.name || service.title || '',
      description: booking.serviceDescription || service.description || '',
      duration: booking.duration || service.duration || service.durationMinutes || null
    },
    bookingDate: asIso(date),
    timeSlot: slot,
    price: Number(booking.price ?? booking.totalPrice ?? service.price) || 0,
    status: String(booking.status || ''),
    createdAt: asIso(booking.createdAt),
    updatedAt: asIso(booking.updatedAt)
  };
}

async function listBookings(uid, { statuses, page, limit }) {
  const collection = db.collection('bookings');
  const snapshots = await Promise.all(sellerFields.map((field) => collection.where(field, '==', uid).get()));
  const unique = new Map();
  for (const snapshot of snapshots) {
    for (const doc of snapshot.docs) {
      const booking = doc.data();
      if (sellerFields.some((field) => booking[field] === uid)) unique.set(doc.id, { id: doc.id, booking });
    }
  }
  let records = [...unique.values()].filter(({ booking }) => !statuses.length || statuses.includes(String(booking.status || '').toLowerCase()));
  records.sort((a, b) => {
    const aDate = asMillis(a.booking.bookingDate || a.booking.date || a.booking.scheduledAt);
    const bDate = asMillis(b.booking.bookingDate || b.booking.date || b.booking.scheduledAt);
    const now = Date.now();
    const aUpcoming = aDate >= now;
    const bUpcoming = bDate >= now;
    if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
    if (aUpcoming && aDate !== bDate) return aDate - bDate;
    if (!aUpcoming && aDate !== bDate) return bDate - aDate;
    return b.id.localeCompare(a.id);
  });
  const total = records.length;
  const start = (page - 1) * limit;
  return { bookings: records.slice(start, start + limit).map(({ id, booking }) => serializeBooking(id, booking)), total };
}

async function changeBookingStatus(uid, bookingId, nextStatus) {
  const ref = db.collection('bookings').doc(bookingId);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return { error: 'BOOKING_NOT_FOUND' };
    const booking = snapshot.data();
    if (!sellerFields.some((field) => booking[field] === uid)) return { error: 'BOOKING_FORBIDDEN' };
    const current = String(booking.status || '').toLowerCase();
    const allowed = (current === 'requested' && ['confirmed', 'rejected'].includes(nextStatus))
      || (current === 'confirmed' && nextStatus === 'completed');
    if (!allowed) return { error: 'INVALID_TRANSITION', current };
    if (nextStatus === 'rejected') await releaseBookingSlot(transaction, booking, snapshot.id);
    if (nextStatus === 'completed') await clearBookingReservation(transaction, booking, snapshot.id);
    const now = new Date().toISOString();
    const update = { status: nextStatus, updatedAt: now, statusUpdatedAt: now };
    if (nextStatus === 'confirmed') update.confirmedAt = now;
    if (nextStatus === 'rejected') update.rejectedAt = now;
    if (nextStatus === 'completed') update.completedAt = now;
    transaction.update(ref, update);
    const event = {
      confirmed: ['booking_confirmed', 'Booking confirmed', 'Your booking has been confirmed.'],
      rejected: ['booking_rejected', 'Booking declined', 'Your booking request was declined.'],
      completed: ['booking_completed', 'Booking completed', 'Your booking has been marked complete.']
    }[nextStatus];
    if (event) writeBookingNotification(transaction, {
      userId: booking.customerId,
      bookingId,
      type: event[0],
      title: event[1],
      message: event[2]
    });
    return { booking: serializeBooking(snapshot.id, { ...booking, ...update }) };
  });
}

function normalizeDate(value) {
  if (value && typeof value.toDate === 'function') return value.toDate().toISOString().slice(0, 10);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === 'string' ? value.slice(0, 10) : '';
}

function parseClock(value) {
  const match = String(value || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  const meridiem = (match[3] || '').toUpperCase();
  if (minute > 59 || hour > 23 || hour < 0) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (meridiem === 'PM' ? 12 : 0);
  }
  return hour * 60 + minute;
}

function slotInterval(value, duration) {
  const text = typeof value === 'string' ? value : `${value?.startTime || ''} - ${value?.endTime || ''}`;
  const parts = text.split(/\s*(?:-|–|to)\s*/i);
  const start = parseClock(parts[0]);
  if (start === null) return null;
  let end = parts.length > 1 ? parseClock(parts[1]) : null;
  if (end === null) end = start + Number(duration || 60);
  if (end <= start) end += 24 * 60;
  return { start, end };
}

function intervalsOverlap(first, second) {
  return first && second && first.start < second.end && second.start < first.end;
}

function zonedDateTimeMillis(date, minutes, timeZone = 'Asia/Kolkata') {
  const [year, month, day] = date.split('-').map(Number);
  const hour = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date(guess)).reduce((result, part) => (result[part.type] = Number(part.value), result), {});
    const observed = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
    return guess - (observed - guess);
  } catch (_error) {
    return guess;
  }
}

function slotText(slot) {
  if (typeof slot === 'string') return slot.trim().toLocaleLowerCase();
  if (!slot || typeof slot !== 'object') return '';
  if (slot.time) return String(slot.time).trim().toLocaleLowerCase();
  return `${slot.startTime || ''} - ${slot.endTime || ''}`.trim().toLocaleLowerCase();
}

function slotAvailable(slot) {
  if (typeof slot === 'string') return true;
  if (!slot || typeof slot !== 'object') return false;
  if (slot.available === false || slot.isAvailable === false || slot.booked === true) return false;
  return !['booked', 'unavailable', 'reserved', 'disabled'].includes(String(slot.status || '').toLowerCase());
}

function unreserveValue(value, bookingId) {
  if (Array.isArray(value.slots)) {
    let changed = false;
    const slots = value.slots.map((slot) => {
      if (!slot || typeof slot !== 'object' || slot.reservedBy !== bookingId) return slot;
      changed = true;
      const { reservedBy, ...rest } = slot;
      return { ...rest, available: true, isAvailable: true, status: 'active' };
    });
    return changed ? { ...value, slots } : null;
  }
  if (value.reservedBy !== bookingId) return null;
  const { reservedBy, ...rest } = value;
  return { ...rest, available: true, isAvailable: true, status: 'active' };
}

async function releaseBookingSlot(transaction, booking, bookingId) {
  const artistId = booking.artistId || booking.sellerId;
  if (!artistId || booking.availabilityId === undefined) return;
  const artistRef = db.collection('users').doc(artistId);
  const artistSnapshot = await transaction.get(artistRef);
  const artist = artistSnapshot.exists ? artistSnapshot.data() : {};
  const reservations = Array.isArray(artist.bookingReservations) ? artist.bookingReservations : [];
  const remainingReservations = reservations.filter((item) => item.bookingId !== bookingId);
  if (booking.availabilityEmbedded) {
    if (!artistSnapshot.exists || !Array.isArray(artist.availability)) return;
    const availability = [...artist.availability];
    const index = Number(booking.availabilityId);
    const released = Number.isInteger(index) && availability[index] ? unreserveValue(availability[index], bookingId) : null;
    if (released) availability[index] = released;
    transaction.update(artistRef, { bookingReservations: remainingReservations, ...(released ? { availability } : {}) });
    return;
  }
  const slotRef = artistRef.collection('availability').doc(String(booking.availabilityId));
  const slotSnapshot = await transaction.get(slotRef);
  const released = slotSnapshot.exists ? unreserveValue(slotSnapshot.data(), bookingId) : null;
  transaction.update(artistRef, { bookingReservations: remainingReservations });
  if (released) transaction.update(slotRef, released);
}

async function clearBookingReservation(transaction, booking, bookingId) {
  const artistId = booking.artistId || booking.sellerId;
  if (!artistId) return;
  const artistRef = db.collection('users').doc(artistId);
  const artistSnapshot = await transaction.get(artistRef);
  if (!artistSnapshot.exists) return;
  const profile = artistSnapshot.data();
  const reservations = Array.isArray(profile.bookingReservations) ? profile.bookingReservations : [];
  transaction.update(artistRef, { bookingReservations: reservations.filter((item) => item.bookingId !== bookingId) });
}

function matchAvailability(records, requestedDate, requestedSlot) {
  const requested = requestedSlot.trim().toLocaleLowerCase();
  for (const record of records) {
    const item = record.data;
    if (!slotAvailable(item)) return { error: 'SLOT_UNAVAILABLE' };
    const itemDate = normalizeDate(item.date || item.availableDate);
    const weekday = new Date(`${requestedDate}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }).toLowerCase();
    if (itemDate && itemDate !== requestedDate) continue;
    if (!itemDate && item.day && String(item.day).toLowerCase() !== weekday) continue;
    const slots = Array.isArray(item.slots) ? item.slots : [];
    const index = slots.findIndex((slot) => slotText(slot) === requested);
    if (index >= 0) {
      if (!slotAvailable(slots[index])) return { error: 'SLOT_UNAVAILABLE' };
      const nextSlots = [...slots];
      const current = slots[index];
      nextSlots[index] = typeof current === 'string'
        ? { time: current, available: false, isAvailable: false, status: 'booked' }
        : { ...current, available: false, isAvailable: false, status: 'booked' };
      return { record, update: { ...item, slots: nextSlots } };
    }
    const parentSlot = `${item.startTime || ''} - ${item.endTime || ''}`.trim().toLocaleLowerCase();
    if (parentSlot && parentSlot === requested) {
      if (!slotAvailable(item)) return { error: 'SLOT_UNAVAILABLE' };
      return { record, update: { ...item, available: false, isAvailable: false, status: 'booked' } };
    }
  }
  return { error: 'SLOT_UNAVAILABLE' };
}

async function createCustomerBooking(customerId, input) {
  const users = db.collection('users');
  const artistRef = users.doc(input.artistId);
  const serviceRef = artistRef.collection('services').doc(input.serviceId);
  const availabilityQuery = artistRef.collection('availability');
  const bookings = db.collection('bookings');
  const bookingRef = bookings.doc();
  const now = new Date().toISOString();
  const result = await db.runTransaction(async (transaction) => {
    const [artistSnapshot, serviceSnapshot] = await Promise.all([transaction.get(artistRef), transaction.get(serviceRef)]);
    if (!artistSnapshot.exists) return { error: 'ARTIST_UNAVAILABLE' };
    const artist = artistSnapshot.data();
    if (artist.role !== 'seller' || artist.status !== 'active' || artist.isDeleted || artist.isActive === false
      || artist.isApproved === false || artist.approved === false
      || ['inactive', 'pending', 'rejected', 'suspended', 'deleted', 'hidden'].includes(String(artist.listingStatus || '').toLowerCase())) {
      return { error: 'ARTIST_UNAVAILABLE' };
    }
    const embedded = Array.isArray(artist.services) ? artist.services.find((service) => service && (service.id === input.serviceId || service.serviceId === input.serviceId)) : null;
    const service = serviceSnapshot.exists ? { id: serviceSnapshot.id, ...serviceSnapshot.data() } : embedded;
    if (!service || service.isActive === false || service.active === false || service.isDeleted || service.deleted
      || !(service.isActive === true || service.active === true || String(service.status || '').toLowerCase() === 'active')) {
      return { error: 'SERVICE_UNAVAILABLE' };
    }
    const price = Number(service.price);
    const duration = Number(service.duration ?? service.durationMinutes);
    if (!Number.isFinite(price) || price < 0 || !Number.isFinite(duration) || duration <= 0) return { error: 'SERVICE_UNAVAILABLE' };

    const embeddedAvailability = Array.isArray(artist.availability);
    const [availabilitySnapshot, existingSnapshot] = await Promise.all([
      embeddedAvailability ? Promise.resolve(null) : transaction.get(availabilityQuery),
      transaction.get(bookings.where('artistId', '==', input.artistId))
    ]);
    const availabilityRecords = embeddedAvailability
      ? artist.availability.map((data, index) => ({ id: String(index), data, embedded: true }))
      : availabilitySnapshot.docs.map((doc) => ({ id: doc.id, data: doc.data(), ref: doc.ref }));
    const reservation = matchAvailability(availabilityRecords, input.date, input.timeSlot);
    if (reservation.error) return reservation;

    const requestedInterval = slotInterval(input.timeSlot, duration);
    const timezone = reservation.record.data.timezone || artist.timezone || 'Asia/Kolkata';
    if (requestedInterval && zonedDateTimeMillis(input.date, requestedInterval.start, timezone) <= Date.now()) return { error: 'PAST_SLOT' };

    const reservations = Array.isArray(artist.bookingReservations) ? artist.bookingReservations : [];
    const reservationOverlap = reservations.some((item) => item.date === input.date && item.status !== 'released'
      && intervalsOverlap(requestedInterval, slotInterval(item.timeSlot, item.duration)));
    if (reservationOverlap) return { error: 'SLOT_UNAVAILABLE' };

    const overlaps = existingSnapshot.docs.some((doc) => {
      const existing = doc.data();
      if (!activeBookingStatuses.has(String(existing.status || '').toLowerCase()) || normalizeDate(existing.date || existing.bookingDate) !== input.date) return false;
      return intervalsOverlap(requestedInterval, slotInterval(existing.timeSlot, existing.duration));
    });
    if (overlaps) return { error: 'SLOT_UNAVAILABLE' };

    const reservedBy = reservation.update.slots
      ? { ...reservation.update, slots: reservation.update.slots.map((slot, index) => index === reservation.update.slots.findIndex((item) => slotText(item) === input.timeSlot.trim().toLocaleLowerCase()) && typeof slot === 'object' ? { ...slot, reservedBy: bookingRef.id } : slot) }
      : { ...reservation.update, reservedBy: bookingRef.id };
    if (reservation.record.embedded) {
      const nextAvailability = [...artist.availability];
      nextAvailability[Number(reservation.record.id)] = reservedBy;
      transaction.update(artistRef, {
        availability: nextAvailability,
        bookingReservations: [...reservations, { bookingId: bookingRef.id, date: input.date, timeSlot: input.timeSlot, duration, status: 'active' }]
      });
    } else {
      transaction.update(artistRef, {
        bookingReservations: [...reservations, { bookingId: bookingRef.id, date: input.date, timeSlot: input.timeSlot, duration, status: 'active' }]
      });
      transaction.update(reservation.record.ref, reservedBy);
    }

    const payload = {
      customerId,
      customerName: input.contactName,
      contactName: input.contactName,
      contactPhone: input.contactPhone,
      artistId: input.artistId,
      sellerId: input.artistId,
      artistName: artist.businessName || artist.name || '',
      artistImage: artist.profileImage || artist.avatar || artist.photoURL || '',
      serviceId: input.serviceId,
      serviceName: service.name || service.title || '',
      serviceDescription: service.description || '',
      price,
      duration,
      location: input.location,
      date: input.date,
      bookingDate: input.date,
      timeSlot: input.timeSlot,
      notes: input.notes,
      status: 'requested',
      timezone,
      availabilityId: reservation.record.id,
      availabilityEmbedded: Boolean(reservation.record.embedded),
      createdAt: now,
      updatedAt: now,
      statusUpdatedAt: now
    };
    transaction.create(bookingRef, payload);
    writeBookingNotification(transaction, {
      userId: input.artistId,
      bookingId: bookingRef.id,
      type: 'booking_requested',
      title: 'New booking request',
      message: `${input.contactName} sent you a booking request.`
    });
    return { booking: serializeBooking(bookingRef.id, payload) };
  });
  return result;
}

async function listCustomerBookings(customerId, { statuses, page, limit }) {
  const snapshot = await db.collection('bookings').where('customerId', '==', customerId).get();
  const records = snapshot.docs.map((doc) => ({ id: doc.id, booking: doc.data() }))
    .filter(({ booking }) => !statuses.length || statuses.includes(String(booking.status || '').toLowerCase()));
  records.sort((a, b) => {
    const aDate = asMillis(a.booking.date || a.booking.bookingDate);
    const bDate = asMillis(b.booking.date || b.booking.bookingDate);
    const now = Date.now();
    const aUpcoming = aDate >= now;
    const bUpcoming = bDate >= now;
    if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
    return aUpcoming ? aDate - bDate : bDate - aDate;
  });
  const total = records.length;
  const start = (page - 1) * limit;
  const selected = records.slice(start, start + limit);
  const bookingsWithArtists = await Promise.all(selected.map(async ({ id, booking }) => {
    let artistName = booking.artistName || '';
    let artistImage = booking.artistImage || '';
    if (!artistName || !artistImage) {
      const artistSnapshot = await db.collection('users').doc(booking.artistId || booking.sellerId).get();
      if (artistSnapshot.exists) {
        const artist = artistSnapshot.data();
        artistName ||= artist.businessName || artist.name || '';
        artistImage ||= artist.profileImage || artist.avatar || artist.photoURL || '';
      }
    }
    return { ...serializeBooking(id, booking), artist: { id: booking.artistId || booking.sellerId || '', name: artistName, image: artistImage } };
  }));
  return { bookings: bookingsWithArtists, total };
}

async function getBookingForViewer(bookingId, viewerId, viewerRole) {
  const snapshot = await db.collection('bookings').doc(bookingId).get();
  if (!snapshot.exists) return { error: 'BOOKING_NOT_FOUND' };
  const booking = snapshot.data();
  const isCustomer = booking.customerId === viewerId;
  const isSeller = sellerFields.some((field) => booking[field] === viewerId);
  if (!isCustomer && !isSeller && viewerRole !== 'admin') return { error: 'BOOKING_FORBIDDEN' };
  const artistId = booking.artistId || booking.sellerId || '';
  const [artistSnapshot, customerSnapshot] = await Promise.all([
    artistId ? db.collection('users').doc(artistId).get() : Promise.resolve(null),
    isCustomer || viewerRole === 'admin' ? Promise.resolve(null) : booking.customerId ? db.collection('users').doc(booking.customerId).get() : Promise.resolve(null)
  ]);
  const artist = artistSnapshot?.exists ? artistSnapshot.data() : {};
  const customer = customerSnapshot?.exists ? customerSnapshot.data() : {};
  return {
    booking: {
      ...serializeBooking(snapshot.id, booking),
      customer: { name: booking.contactName || booking.customerName || customer.name || '', phone: booking.contactPhone || '' },
      artist: { id: artistId, name: booking.artistName || artist.businessName || artist.name || '', image: booking.artistImage || artist.profileImage || artist.avatar || '' },
      location: booking.location || null,
      notes: booking.notes || '',
      cancellationReason: booking.cancellationReason || ''
    }
  };
}

function bookingStartMillis(booking) {
  const date = normalizeDate(booking.date || booking.bookingDate);
  const interval = slotInterval(booking.timeSlot, booking.duration);
  if (!date || !interval) return 0;
  return zonedDateTimeMillis(date, interval.start, booking.timezone || 'Asia/Kolkata');
}

async function cancelCustomerBooking(customerId, bookingId, reason) {
  const ref = db.collection('bookings').doc(bookingId);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return { error: 'BOOKING_NOT_FOUND' };
    const booking = snapshot.data();
    if (booking.customerId !== customerId) return { error: 'BOOKING_FORBIDDEN' };
    const current = String(booking.status || '').toLowerCase();
    if (!['requested', 'confirmed'].includes(current)) return { error: 'INVALID_TRANSITION', current };
    const cutoffMinutes = Math.max(0, Number(process.env.BOOKING_CANCELLATION_CUTOFF_MINUTES) || 0);
    const startsAt = bookingStartMillis(booking);
    if (current === 'confirmed' && startsAt && Date.now() >= startsAt - cutoffMinutes * 60 * 1000) return { error: 'CANCELLATION_CUTOFF', cutoffMinutes };
    await releaseBookingSlot(transaction, booking, snapshot.id);
    const now = new Date().toISOString();
    const update = { status: 'cancelled', updatedAt: now, statusUpdatedAt: now, cancelledAt: now };
    if (reason) update.cancellationReason = reason;
    transaction.update(ref, update);
    writeBookingNotification(transaction, {
      userId: booking.artistId || booking.sellerId,
      bookingId,
      type: 'booking_cancelled',
      title: 'Booking cancelled',
      message: 'A customer cancelled their booking.'
    });
    return { booking: serializeBooking(snapshot.id, { ...booking, ...update }) };
  });
}

module.exports = {
  getMyListing, getMyPortfolio, addPortfolioItem, createListing, updateListing, listBookings, changeBookingStatus,
  createCustomerBooking, listCustomerBookings, getBookingForViewer, cancelCustomerBooking
};
