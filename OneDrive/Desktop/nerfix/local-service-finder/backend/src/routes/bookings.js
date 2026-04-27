const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getProviderBookings,
  updateBookingStatus,
  getBookingById
} = require('../controllers/bookingController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/provider', requireRole('provider'), getProviderBookings);
router.get('/:id', getBookingById);
router.patch('/:id/status', updateBookingStatus);

module.exports = router;
