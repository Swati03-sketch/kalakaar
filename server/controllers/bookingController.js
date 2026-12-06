const sellerService = require('../services/sellerService');

async function createBooking(req, res, next) {
  try {
    const result = await sellerService.createCustomerBooking(req.user.uid, req.validatedBooking);
    if (result.error === 'ARTIST_UNAVAILABLE') return res.status(404).json({ success: false, message: 'Artist is not publicly available' });
    if (result.error === 'SERVICE_UNAVAILABLE') return res.status(404).json({ success: false, message: 'Service is not available for this artist' });
    if (result.error === 'SLOT_UNAVAILABLE') return res.status(409).json({ success: false, message: 'The requested time slot is unavailable' });
    if (result.error === 'PAST_SLOT') return res.status(400).json({ success: false, message: 'Bookings cannot be requested for past times' });
    return res.status(201).json({ success: true, message: 'Booking request created successfully', data: result.booking });
  } catch (error) { return next(error); }
}

async function getMyBookings(req, res, next) {
  try {
    const result = await sellerService.listCustomerBookings(req.user.uid, req.bookingFilters);
    const { page, limit } = req.bookingFilters;
    return res.status(200).json({
      success: true,
      message: result.total ? 'Bookings retrieved successfully' : 'No bookings found',
      data: result.bookings,
      pagination: { total: result.total, page, pageSize: limit, totalPages: Math.ceil(result.total / limit) }
    });
  } catch (error) { return next(error); }
}

async function getBookingById(req, res, next) {
  try {
    const result = await sellerService.getBookingForViewer(req.params.bookingId, req.user.uid, req.user.profile.role);
    if (result.error === 'BOOKING_NOT_FOUND') return res.status(404).json({ success: false, message: 'Booking not found' });
    if (result.error === 'BOOKING_FORBIDDEN') return res.status(403).json({ success: false, message: 'You are not authorized to view this booking' });
    return res.status(200).json({ success: true, message: 'Booking retrieved successfully', data: result.booking });
  } catch (error) { return next(error); }
}

async function updateBookingStatus(req, res, next) {
  try {
    if (req.user.profile.role === 'customer') {
      if (req.requestedBookingStatus !== 'cancelled') return res.status(400).json({ success: false, message: 'Customers may only cancel bookings' });
      const result = await sellerService.cancelCustomerBooking(req.user.uid, req.params.bookingId, req.cancellationReason || '');
      if (result.error === 'BOOKING_NOT_FOUND') return res.status(404).json({ success: false, message: 'Booking not found' });
      if (result.error === 'BOOKING_FORBIDDEN') return res.status(403).json({ success: false, message: 'You cannot update this booking' });
      if (result.error === 'INVALID_TRANSITION') return res.status(409).json({ success: false, message: `Cannot cancel a ${result.current} booking` });
      if (result.error === 'CANCELLATION_CUTOFF') return res.status(409).json({ success: false, message: `Cancellation must be made at least ${result.cutoffMinutes} minutes before the booking starts` });
      return res.status(200).json({ success: true, message: 'Booking cancelled successfully', data: result.booking });
    }

    const result = await sellerService.changeBookingStatus(req.user.uid, req.params.bookingId, req.requestedBookingStatus);
    if (result.error === 'BOOKING_NOT_FOUND') return res.status(404).json({ success: false, message: 'Booking not found' });
    if (result.error === 'BOOKING_FORBIDDEN') return res.status(403).json({ success: false, message: 'You cannot update this booking' });
    if (result.error === 'INVALID_TRANSITION') return res.status(409).json({ success: false, message: `Cannot change booking status from ${result.current} to ${req.requestedBookingStatus}` });
    return res.status(200).json({ success: true, message: 'Booking status updated successfully', data: result.booking });
  } catch (error) { return next(error); }
}

module.exports = { createBooking, getMyBookings, getBookingById, updateBookingStatus };
