const express = require('express');
const { getCategories, getArtists, getArtistById } = require('../controllers/marketplaceController');
const { validateArtistQuery, validateArtistId } = require('../validators/marketplaceValidators');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const sellerController = require('../controllers/sellerController');
const bookingController = require('../controllers/bookingController');
const {
  validateListingCreate,
  validateListingUpdate,
  validatePortfolioItem,
  validatePortfolioUploadCleanup,
  validateBookingQuery,
  validateBookingStatus
} = require('../validators/sellerValidators');
const { validateCreateBooking, validateBookingListQuery } = require('../validators/bookingValidators');
const notificationController = require('../controllers/notificationController');
const { validateNotificationQuery, validateNotificationId } = require('../validators/notificationValidators');

const router = express.Router();

router.get('/categories', getCategories);
router.get('/artists', validateArtistQuery, getArtists);
router.post('/bookings', authMiddleware, roleMiddleware('customer'), validateCreateBooking, bookingController.createBooking);
router.get('/bookings/me', authMiddleware, roleMiddleware('customer'), validateBookingListQuery, bookingController.getMyBookings);
router.get('/bookings/:bookingId', authMiddleware, roleMiddleware('customer', 'seller', 'admin'), bookingController.getBookingById);
router.get('/artists/me', authMiddleware, roleMiddleware('seller'), sellerController.getMyListing);
router.get('/artists/me/portfolio', authMiddleware, roleMiddleware('seller', { allowPendingSeller: true }), sellerController.getMyPortfolio);
router.post('/artists/me/portfolio/upload-signature', authMiddleware, roleMiddleware('seller', { allowPendingSeller: true }), sellerController.getPortfolioUploadSignature);
router.delete('/artists/me/portfolio/upload', authMiddleware, roleMiddleware('seller', { allowPendingSeller: true }), validatePortfolioUploadCleanup, sellerController.deletePortfolioUpload);
router.post('/artists/me/portfolio', authMiddleware, roleMiddleware('seller', { allowPendingSeller: true }), validatePortfolioItem, sellerController.addPortfolioItem);
router.post('/artists', authMiddleware, roleMiddleware('seller'), validateListingCreate, sellerController.createListing);
router.patch('/artists/me', authMiddleware, roleMiddleware('seller'), validateListingUpdate, sellerController.updateMyListing);
router.get('/artists/me/bookings', authMiddleware, roleMiddleware('seller'), validateBookingQuery, sellerController.getMyBookings);
router.patch('/bookings/:bookingId/status', authMiddleware, roleMiddleware('seller', 'customer'), validateBookingStatus, bookingController.updateBookingStatus);
router.get('/notifications', authMiddleware, validateNotificationQuery, notificationController.getNotifications);
router.patch('/notifications/:notificationId/read', authMiddleware, validateNotificationId, notificationController.markAsRead);
router.get('/artists/:artistId', validateArtistId, getArtistById);

module.exports = router;
