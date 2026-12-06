const LISTING_FIELDS = new Set([
  'businessName', 'bio', 'description', 'profileImage', 'coverImage', 'categories',
  'location', 'postalCode', 'speciality', 'website', 'keywords'
]);
const PORTFOLIO_FIELDS = new Set(['image', 'caption', 'price', 'publicId']);
const BOOKING_STATUSES = new Set(['requested', 'confirmed', 'completed', 'rejected', 'cancelled']);
const TRANSITION_TARGETS = new Set(['confirmed', 'rejected', 'completed', 'cancelled']);

function validateImage(value, field) {
  if (value === '') return null;
  try {
    if (new URL(value).protocol !== 'https:') throw new Error('invalid');
  } catch (_error) {
    return `${field} must be a valid HTTPS URL`;
  }
  return null;
}

function validatePortfolioItem(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ success: false, message: 'A JSON object is required' });
  }
  if (Object.keys(body).some((field) => !PORTFOLIO_FIELDS.has(field))) {
    return res.status(400).json({ success: false, message: 'Portfolio item contains unsupported fields' });
  }
  if (typeof body.caption !== 'string' || !body.caption.trim() || body.caption.trim().length > 160) {
    return res.status(400).json({ success: false, message: 'caption is required and must be 160 characters or fewer' });
  }
  if (typeof body.image !== 'string' || !body.image.trim() || body.image.length > 2048) {
    return res.status(400).json({ success: false, message: 'image must be an HTTPS URL' });
  }
  const imageError = validateImage(body.image, 'image');
  if (imageError) return res.status(400).json({ success: false, message: imageError });
  if (body.publicId !== undefined && (typeof body.publicId !== 'string' || !body.publicId.startsWith(`kalakaar/portfolio/${req.user.uid}/`) || body.publicId.includes('..'))) {
    return res.status(400).json({ success: false, message: 'publicId must identify an upload created for this seller' });
  }
  if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price <= 0 || body.price > 100000000) {
    return res.status(400).json({ success: false, message: 'price must be a number greater than 0 and no more than 100000000' });
  }

  req.validatedPortfolioItem = {
    image: body.image,
    caption: body.caption.trim(),
    price: body.price,
    ...(body.publicId ? { publicId: body.publicId } : {})
  };
  return next();
}

function validatePortfolioUploadCleanup(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || Object.keys(body).length !== 1 || typeof body.publicId !== 'string'
    || !body.publicId.startsWith(`kalakaar/portfolio/${req.user.uid}/`) || body.publicId.includes('..')) {
    return res.status(400).json({ success: false, message: 'A valid publicId owned by this seller is required' });
  }
  req.cloudinaryPublicId = body.publicId;
  return next();
}

function validateListing(req, res, next, { partial }) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ success: false, message: 'A JSON object is required' });
  }
  const keys = Object.keys(body);
  if (keys.some((key) => !LISTING_FIELDS.has(key))) {
    return res.status(400).json({ success: false, message: 'Listing contains unsupported or admin-controlled fields' });
  }
  if (!partial && (!keys.includes('businessName') || !keys.includes('categories') || !keys.includes('location'))) {
    return res.status(400).json({ success: false, message: 'businessName, categories, and location are required' });
  }
  if (partial && !keys.length) return res.status(400).json({ success: false, message: 'At least one field must be provided' });

  const clean = {};
  for (const [key, value] of Object.entries(body)) {
    if (['profileImage', 'coverImage', 'website'].includes(key)) {
      if (typeof value !== 'string' || value.length > 2048) return res.status(400).json({ success: false, message: `${key} must be a URL string` });
      const error = key === 'website' ? null : validateImage(value, key);
      if (error) return res.status(400).json({ success: false, message: error });
      if (key === 'website' && value) {
        try { if (!['https:', 'http:'].includes(new URL(value).protocol)) throw new Error('invalid'); }
        catch (_error) { return res.status(400).json({ success: false, message: 'website must be a valid HTTP or HTTPS URL' }); }
      }
      clean[key] = value;
      continue;
    }
    if (key === 'categories' || key === 'keywords') {
      if (!Array.isArray(value) || value.length > 30) return res.status(400).json({ success: false, message: `${key} must be an array with at most 30 entries` });
      if (key === 'categories') {
        const valid = value.every((entry) => typeof entry === 'string' && entry.trim().length > 0 && entry.length <= 120
          || entry && typeof entry === 'object' && !Array.isArray(entry)
            && ['id', 'categoryId', 'slug', 'name', 'title', 'label'].every((field) => entry[field] === undefined || typeof entry[field] === 'string')
            && Boolean(entry.id || entry.categoryId || entry.slug || entry.name || entry.title || entry.label));
        if (!valid) return res.status(400).json({ success: false, message: 'categories must contain category IDs or category objects' });
        clean[key] = value.map((entry) => {
          if (typeof entry === 'string') return entry.trim();
          const id = entry.id || entry.categoryId || entry.slug || entry.name || entry.title || entry.label;
          const name = entry.name || entry.title || entry.label || id;
          return { id: String(id).trim(), name: String(name).trim() };
        });
      } else {
        if (!value.every((entry) => typeof entry === 'string' && entry.trim().length <= 80)) return res.status(400).json({ success: false, message: 'keywords must contain strings of at most 80 characters' });
        clean[key] = value.map((entry) => entry.trim());
      }
      continue;
    }
    if (key === 'location') {
      const validObject = value && typeof value === 'object' && !Array.isArray(value)
        && Object.keys(value).every((field) => ['city', 'state', 'country', 'postalCode', 'pinCode'].includes(field))
        && Object.values(value).every((part) => typeof part === 'string' && part.length <= 120);
      if (!(typeof value === 'string' && value.trim().length <= 250) && !validObject) {
        return res.status(400).json({ success: false, message: 'location must be a string or an object containing public location fields' });
      }
      clean[key] = typeof value === 'string' ? value.trim() : value;
      continue;
    }
    if (typeof value !== 'string' || value.length > (key === 'description' || key === 'bio' ? 5000 : key === 'businessName' ? 160 : 250)) {
      return res.status(400).json({ success: false, message: `${key} must be a string within its allowed length` });
    }
    if (['businessName', 'postalCode'].includes(key) && !value.trim()) return res.status(400).json({ success: false, message: `${key} cannot be empty` });
    clean[key] = value.trim();
  }
  if (!partial && (!clean.businessName || !clean.categories?.length || !clean.location)) {
    return res.status(400).json({ success: false, message: 'businessName, at least one category, and location are required' });
  }
  req.validatedListing = clean;
  return next();
}

function validateListingCreate(req, res, next) { return validateListing(req, res, next, { partial: false }); }
function validateListingUpdate(req, res, next) { return validateListing(req, res, next, { partial: true }); }

function validateBookingQuery(req, res, next) {
  const status = req.query.status;
  const statuses = status === undefined ? [] : String(status).split(',').map((part) => part.trim()).filter(Boolean);
  if (status !== undefined && (!statuses.length || statuses.some((item) => !BOOKING_STATUSES.has(item)))) {
    return res.status(400).json({ success: false, message: 'status must contain requested, confirmed, completed, rejected, or cancelled' });
  }
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);
  if (!Number.isInteger(page) || page < 1 || page > 100000) return res.status(400).json({ success: false, message: 'page must be an integer between 1 and 100000' });
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) return res.status(400).json({ success: false, message: 'limit must be an integer between 1 and 100' });
  req.bookingFilters = { statuses: [...new Set(statuses)], page, limit };
  return next();
}

function validateBookingStatus(req, res, next) {
  const { bookingId } = req.params;
  if (!bookingId || bookingId.length > 128 || /[/.]/.test(bookingId)) return res.status(400).json({ success: false, message: 'bookingId is invalid' });
  const body = req.body || {};
  if (Object.keys(body).some((field) => !['status', 'cancellationReason'].includes(field))) {
    return res.status(400).json({ success: false, message: 'Only status and cancellationReason may be provided' });
  }
  const { status } = body;
  if (!TRANSITION_TARGETS.has(status)) return res.status(400).json({ success: false, message: 'status must be confirmed, rejected, completed, or cancelled' });
  if (body.cancellationReason !== undefined && (typeof body.cancellationReason !== 'string' || body.cancellationReason.length > 500)) {
    return res.status(400).json({ success: false, message: 'cancellationReason must be a string of at most 500 characters' });
  }
  req.requestedBookingStatus = status;
  req.cancellationReason = (body.cancellationReason || '').trim();
  return next();
}

module.exports = {
  validateListingCreate,
  validateListingUpdate,
  validatePortfolioItem,
  validatePortfolioUploadCleanup,
  validateBookingQuery,
  validateBookingStatus
};
