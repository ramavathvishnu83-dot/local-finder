const express = require('express');
const router = express.Router();
const { getProviderSlots, addSlot, addBulkSlots, deleteSlot, getMySlots } = require('../controllers/slotController');
const { authenticate, requireRole } = require('../middleware/auth');

// Public
router.get('/provider/:id', getProviderSlots);

// Provider only
router.get('/my', authenticate, requireRole('provider'), getMySlots);
router.post('/', authenticate, requireRole('provider'), addSlot);
router.post('/bulk', authenticate, requireRole('provider'), addBulkSlots);
router.delete('/:id', authenticate, requireRole('provider'), deleteSlot);

module.exports = router;
