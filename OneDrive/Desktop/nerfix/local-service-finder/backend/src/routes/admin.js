const express = require('express');
const router = express.Router();
const {
  getStats,
  getAllProviders,
  verifyProvider,
  getAllUsers,
  getAllBookings,
  deleteUser
} = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate, requireRole('admin'));

router.get('/stats', getStats);
router.get('/providers', getAllProviders);
router.patch('/providers/:id/verify', verifyProvider);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/bookings', getAllBookings);

module.exports = router;
