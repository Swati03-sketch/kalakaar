const ALLOWED_STATUSES = new Set(['requested', 'confirmed', 'completed', 'rejected', 'cancelled']);
const CREATE_FIELDS = new Set(['artistId', 'serviceId', 'contactName', 'contactPhone', 'location', 'date', 'timeSlot', 'notes']);

function validateCreateBooking(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ success: false, message: 'A JSON object is required' });
  if (Object.keys(body).some((key) => !CREATE_FIELDS.has(key))) return res.status(400).json({ success: false, message: 'Booking contains unsupported fields' });
  for (const field of ['artistId', 'serviceId', 'contactName', 'contactPhone', 'date', 'timeSlot']) {
    if (typeof body[field] !== 'string' || !body[field].trim()) return res.status(400).json({ success: false, message: `${field} is required` });
  }
  if (body.artistId.length > 128 || body.serviceId.length > 128) return res.status(400).json({ success: false, message: 'artistId and serviceId must be 128 characters or fewer' });
  if (body.contactName.trim().length > 120) return res.status(400).json({ success: false, message: 'contactName must be 120 characters or fewer' });
  if (!/^\+?[0-9 ()-]{7,20}$/.test(body.contactPhone.trim())) return res.status(400).json({ success: false, message: 'contactPhone must be a valid phone number' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date) || !Number.isFinite(Date.parse(`${body.date}T00:00:00Z`)) || new Date(`${body.date}T00:00:00Z`).toISOString().slice(0, 10) !== body.date) {
    return res.status(400).json({ success: false, message: 'date must be a valid YYYY-MM-DD date' });
  }
  if (body.timeSlot.trim().length > 120) return res.status(400).json({ success: false, message: 'timeSlot must be 120 characters or fewer' });
  if (body.notes !== undefined && (typeof body.notes !== 'string' || body.notes.length > 1000)) return res.status(400).json({ success: false, message: 'notes must be a string of at most 1000 characters' });
  const location = body.location;
  if (!location || typeof location !== 'object' || Array.isArray(location)) return res.status(400).json({ success: false, message: 'location must be an address object' });
  const allowedLocation = new Set(['address', 'addressLine1', 'addressLine2', 'city', 'state', 'postalCode', 'country', 'landmark']);
  if (Object.keys(location).some((key) => !allowedLocation.has(key)) || Object.values(location).some((value) => typeof value !== 'string' || value.length > 250)) {
    return res.status(400).json({ success: false, message: 'location contains unsupported fields or invalid values' });
  }
  if (!(location.address || location.addressLine1) || !location.city) return res.status(400).json({ success: false, message: 'location requires an address and city' });
  const today = new Date().toISOString().slice(0, 10);
  if (body.date < today) return res.status(400).json({ success: false, message: 'Bookings cannot be requested for past dates' });
  req.validatedBooking = {
    artistId: body.artistId.trim(), serviceId: body.serviceId.trim(), contactName: body.contactName.trim(),
    contactPhone: body.contactPhone.trim(), location: Object.fromEntries(Object.entries(location).map(([key, value]) => [key, value.trim()])),
    date: body.date, timeSlot: body.timeSlot.trim(), notes: (body.notes || '').trim()
  };
  return next();
}

function validateBookingListQuery(req, res, next) {
  const raw = req.query.status;
  const statuses = raw === undefined ? [] : String(raw).split(',').map((status) => status.trim()).filter(Boolean);
  if (raw !== undefined && (!statuses.length || statuses.some((status) => !ALLOWED_STATUSES.has(status)))) {
    return res.status(400).json({ success: false, message: 'status must contain requested, confirmed, completed, rejected, or cancelled' });
  }
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);
  if (!Number.isInteger(page) || page < 1 || page > 100000) return res.status(400).json({ success: false, message: 'page must be an integer between 1 and 100000' });
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) return res.status(400).json({ success: false, message: 'limit must be an integer between 1 and 100' });
  req.bookingFilters = { statuses: [...new Set(statuses)], page, limit };
  return next();
}

function validateCustomerCancellation(req, res, next) {
  const { bookingId } = req.params;
  if (!bookingId || bookingId.length > 128 || /[/.]/.test(bookingId)) return res.status(400).json({ success: false, message: 'bookingId is invalid' });
  const body = req.body || {};
  if (Object.keys(body).some((field) => !['status', 'cancellationReason'].includes(field))) return res.status(400).json({ success: false, message: 'Only status and cancellationReason may be provided' });
  if (body.status !== 'cancelled') return res.status(400).json({ success: false, message: 'Customers may only cancel bookings' });
  if (body.cancellationReason !== undefined && (typeof body.cancellationReason !== 'string' || body.cancellationReason.length > 500)) return res.status(400).json({ success: false, message: 'cancellationReason must be a string of at most 500 characters' });
  req.cancellationReason = (body.cancellationReason || '').trim();
  return next();
}

module.exports = { validateCreateBooking, validateBookingListQuery, validateCustomerCancellation };
