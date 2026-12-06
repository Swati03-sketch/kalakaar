const sellerService = require('../services/sellerService');
const cloudinaryService = require('../services/cloudinaryService');

function getPortfolioUploadSignature(req, res, next) {
  try {
    const signature = cloudinaryService.getPortfolioUploadSignature(req.user.uid);
    return res.set('Cache-Control', 'no-store').status(200).json({ success: true, message: 'Upload signature created', data: signature });
  } catch (error) {
    if (error.code === 'CLOUDINARY_NOT_CONFIGURED') return res.status(503).json({ success: false, message: error.message });
    return next(error);
  }
}

async function deletePortfolioUpload(req, res, next) {
  try {
    await cloudinaryService.deletePortfolioUpload(req.user.uid, req.cloudinaryPublicId);
    return res.status(200).json({ success: true, message: 'Uploaded image removed' });
  } catch (error) {
    if (error.code === 'CLOUDINARY_NOT_CONFIGURED') return res.status(503).json({ success: false, message: error.message });
    if (error.code === 'CLOUDINARY_ASSET_FORBIDDEN') return res.status(403).json({ success: false, message: error.message });
    return next(error);
  }
}

async function getMyListing(req, res, next) {
  try {
    const listing = await sellerService.getMyListing(req.user.uid);
    if (!listing) return res.status(404).json({ success: false, message: 'Artist listing not found' });
    return res.status(200).json({ success: true, message: 'Artist listing retrieved successfully', data: listing });
  } catch (error) { return next(error); }
}

async function getMyPortfolio(req, res, next) {
  try {
    const portfolio = await sellerService.getMyPortfolio(req.user.uid);
    if (!portfolio) return res.status(404).json({ success: false, message: 'Artist profile not found or unavailable' });
    return res.status(200).json({ success: true, message: 'Portfolio retrieved successfully', data: portfolio });
  } catch (error) { return next(error); }
}

async function addPortfolioItem(req, res, next) {
  try {
    const result = await sellerService.addPortfolioItem(req.user.uid, req.validatedPortfolioItem);
    if (result.error === 'SELLER_PROFILE_NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'Seller profile not found' });
    }
    if (result.error === 'SELLER_NOT_ALLOWED') {
      return res.status(403).json({ success: false, message: 'This seller account cannot upload work' });
    }
    return res.status(201).json({ success: true, message: 'Work added to portfolio successfully', data: result.item });
  } catch (error) { return next(error); }
}

async function createListing(req, res, next) {
  try {
    const result = await sellerService.createListing(req.user.uid, req.validatedListing);
    if (result.duplicate) return res.status(409).json({ success: false, message: 'An artist listing already exists for this seller' });
    return res.status(201).json({ success: true, message: 'Artist listing created successfully', data: result.listing });
  } catch (error) {
    if (error.code === 'SELLER_PROFILE_NOT_FOUND') return res.status(404).json({ success: false, message: error.message });
    if (error.code === 'SELLER_NOT_APPROVED') return res.status(403).json({ success: false, message: error.message });
    return next(error);
  }
}

async function updateMyListing(req, res, next) {
  try {
    const listing = await sellerService.updateListing(req.user.uid, req.validatedListing);
    if (!listing) return res.status(404).json({ success: false, message: 'Artist listing not found or unavailable' });
    return res.status(200).json({ success: true, message: 'Artist listing updated successfully', data: listing });
  } catch (error) { return next(error); }
}

async function getMyBookings(req, res, next) {
  try {
    const result = await sellerService.listBookings(req.user.uid, req.bookingFilters);
    const { page, limit } = req.bookingFilters;
    return res.status(200).json({
      success: true,
      message: result.total ? 'Bookings retrieved successfully' : 'No bookings found',
      data: result.bookings,
      pagination: { total: result.total, page, pageSize: limit, totalPages: Math.ceil(result.total / limit) }
    });
  } catch (error) { return next(error); }
}

async function updateBookingStatus(req, res, next) {
  try {
    const result = await sellerService.changeBookingStatus(req.user.uid, req.params.bookingId, req.requestedBookingStatus);
    if (result.error === 'BOOKING_NOT_FOUND') return res.status(404).json({ success: false, message: 'Booking not found' });
    if (result.error === 'BOOKING_FORBIDDEN') return res.status(403).json({ success: false, message: 'You cannot update this booking' });
    if (result.error === 'INVALID_TRANSITION') return res.status(409).json({ success: false, message: `Cannot change booking status from ${result.current} to ${req.requestedBookingStatus}` });
    return res.status(200).json({ success: true, message: 'Booking status updated successfully', data: result.booking });
  } catch (error) { return next(error); }
}

module.exports = {
  getMyListing,
  getMyPortfolio,
  getPortfolioUploadSignature,
  deletePortfolioUpload,
  addPortfolioItem,
  createListing,
  updateMyListing,
  getMyBookings,
  updateBookingStatus
};
