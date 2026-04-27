const express = require('express');
const router = express.Router();
const { createReview, getProviderReviews } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

router.get('/provider/:id', getProviderReviews);
router.post('/', authenticate, createReview);

module.exports = router;
