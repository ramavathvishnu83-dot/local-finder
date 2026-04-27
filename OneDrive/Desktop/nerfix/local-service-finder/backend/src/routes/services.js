const express = require('express');
const router = express.Router();
const {
  getCategories,
  getProviders,
  getProviderById,
  createProviderProfile,
  updateProviderProfile,
  getMyProviderProfile
} = require('../controllers/serviceController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/categories', getCategories);
router.get('/providers', getProviders);
router.get('/providers/:id', getProviderById);

// Provider profile management
router.get('/my-profile', authenticate, requireRole('provider'), getMyProviderProfile);
router.post('/provider-profile', authenticate, requireRole('provider'), createProviderProfile);
router.patch('/provider-profile', authenticate, requireRole('provider'), updateProviderProfile);

module.exports = router;
