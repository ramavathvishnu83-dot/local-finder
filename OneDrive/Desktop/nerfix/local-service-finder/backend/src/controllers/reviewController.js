const { query } = require('../config/db');

/**
 * POST /api/reviews
 * Submit a review - only for completed bookings
 */
const createReview = async (req, res) => {
  try {
    const { booking_id, rating, comment } = req.body;

    if (!booking_id || !rating) {
      return res.status(400).json({ message: 'Booking ID and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Verify booking belongs to user and is completed
    const bookingResult = await query(
      `SELECT b.id, b.user_id, b.provider_id, b.status
       FROM bookings b
       WHERE b.id = $1`,
      [booking_id]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    if (booking.user_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only review your own bookings' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'You can only review completed bookings' });
    }

    // Check if review already exists for this booking
    const existingReview = await query(
      'SELECT id FROM reviews WHERE booking_id = $1',
      [booking_id]
    );

    if (existingReview.rows.length > 0) {
      return res.status(409).json({ message: 'You have already reviewed this booking' });
    }

    // Create review
    const reviewResult = await query(
      `INSERT INTO reviews (booking_id, user_id, provider_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [booking_id, req.user.id, booking.provider_id, rating, comment || null]
    );

    // Update provider's average rating
    await query(
      `UPDATE service_providers
       SET avg_rating = (
         SELECT ROUND(AVG(rating)::numeric, 2)
         FROM reviews
         WHERE provider_id = $1
       ),
       total_reviews = (
         SELECT COUNT(*) FROM reviews WHERE provider_id = $1
       )
       WHERE id = $1`,
      [booking.provider_id]
    );

    res.status(201).json({
      message: 'Review submitted successfully',
      review: reviewResult.rows[0]
    });
  } catch (err) {
    console.error('CreateReview error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/reviews/provider/:id
 * Get all reviews for a provider
 */
const getProviderReviews = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const countResult = await query(
      'SELECT COUNT(*) FROM reviews WHERE provider_id = $1',
      [id]
    );

    const result = await query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              u.name as user_name, u.avatar as user_avatar
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.provider_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2 OFFSET $3`,
      [id, parseInt(limit), offset]
    );

    // Rating distribution
    const distResult = await query(
      `SELECT rating, COUNT(*) as count
       FROM reviews
       WHERE provider_id = $1
       GROUP BY rating
       ORDER BY rating DESC`,
      [id]
    );

    res.json({
      reviews: result.rows,
      distribution: distResult.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (err) {
    console.error('GetProviderReviews error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createReview, getProviderReviews };
