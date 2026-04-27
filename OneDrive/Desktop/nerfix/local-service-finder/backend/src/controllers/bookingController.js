const { query, getClient } = require('../config/db');

/**
 * POST /api/bookings
 * Create a new booking
 */
const createBooking = async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const { provider_id, slot_id, description, address, scheduled_date, scheduled_time } = req.body;

    if (!provider_id || !scheduled_date) {
      return res.status(400).json({ message: 'Provider and scheduled date are required' });
    }

    // Verify provider exists and is verified
    const providerResult = await client.query(
      `SELECT sp.id, sp.price_type, sp.price_fixed, sp.price_min, sp.availability
       FROM service_providers sp
       WHERE sp.id = $1 AND sp.is_verified = true`,
      [provider_id]
    );

    if (providerResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Provider not found or not verified' });
    }

    const provider = providerResult.rows[0];

    // If slot_id provided, mark it as booked
    if (slot_id) {
      const slotResult = await client.query(
        'SELECT id, is_booked FROM time_slots WHERE id = $1 AND provider_id = $2',
        [slot_id, provider_id]
      );

      if (slotResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: 'Time slot not found' });
      }

      if (slotResult.rows[0].is_booked) {
        await client.query('ROLLBACK');
        return res.status(409).json({ message: 'Time slot already booked' });
      }

      await client.query('UPDATE time_slots SET is_booked = true WHERE id = $1', [slot_id]);
    }

    // Calculate price
    let totalPrice = null;
    if (provider.price_type === 'fixed') {
      totalPrice = provider.price_fixed;
    } else if (provider.price_type === 'range' || provider.price_type === 'hourly') {
      totalPrice = provider.price_min;
    }

    const bookingResult = await client.query(
      `INSERT INTO bookings (user_id, provider_id, slot_id, description, address, scheduled_date, scheduled_time, total_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [req.user.id, provider_id, slot_id || null, description, address, scheduled_date, scheduled_time || null, totalPrice]
    );

    // Increment provider booking count
    await client.query(
      'UPDATE service_providers SET total_bookings = total_bookings + 1 WHERE id = $1',
      [provider_id]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Booking created successfully',
      booking: bookingResult.rows[0]
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('CreateBooking error:', err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

/**
 * GET /api/bookings/my
 * Get current user's bookings
 */
const getMyBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = ['b.user_id = $1'];
    let params = [req.user.id];
    let paramIdx = 2;

    if (status) {
      conditions.push(`b.status = $${paramIdx++}`);
      params.push(status);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await query(
      `SELECT COUNT(*) FROM bookings b ${whereClause}`,
      params
    );

    const result = await query(
      `SELECT b.id, b.status, b.description, b.address, b.scheduled_date, b.scheduled_time,
              b.total_price, b.notes, b.created_at,
              u.name as provider_name, u.avatar as provider_avatar, u.phone as provider_phone,
              sp.id as provider_id, sp.avg_rating,
              c.name as category_name, c.icon as category_icon,
              r.id as review_id, r.rating as review_rating
       FROM bookings b
       JOIN service_providers sp ON sp.id = b.provider_id
       JOIN users u ON u.id = sp.user_id
       JOIN categories c ON c.id = sp.category_id
       LEFT JOIN reviews r ON r.booking_id = b.id
       ${whereClause}
       ORDER BY b.created_at DESC
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      bookings: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (err) {
    console.error('GetMyBookings error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/bookings/provider
 * Get bookings for the logged-in provider
 */
const getProviderBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Get provider id
    const spResult = await query(
      'SELECT id FROM service_providers WHERE user_id = $1',
      [req.user.id]
    );

    if (spResult.rows.length === 0) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }

    const providerId = spResult.rows[0].id;

    let conditions = ['b.provider_id = $1'];
    let params = [providerId];
    let paramIdx = 2;

    if (status) {
      conditions.push(`b.status = $${paramIdx++}`);
      params.push(status);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const result = await query(
      `SELECT b.id, b.status, b.description, b.address, b.scheduled_date, b.scheduled_time,
              b.total_price, b.notes, b.created_at,
              u.name as user_name, u.avatar as user_avatar, u.phone as user_phone, u.email as user_email
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       ${whereClause}
       ORDER BY b.created_at DESC
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({ bookings: result.rows });
  } catch (err) {
    console.error('GetProviderBookings error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PATCH /api/bookings/:id/status
 * Update booking status
 */
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Get booking
    const bookingResult = await query(
      `SELECT b.*, sp.user_id as provider_user_id
       FROM bookings b
       JOIN service_providers sp ON sp.id = b.provider_id
       WHERE b.id = $1`,
      [id]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    // Authorization: user can cancel their own, provider can confirm/complete/cancel
    const isOwner = booking.user_id === req.user.id;
    const isProvider = booking.provider_user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isProvider && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (isOwner && !isAdmin && status !== 'cancelled') {
      return res.status(403).json({ message: 'Users can only cancel bookings' });
    }

    const result = await query(
      `UPDATE bookings SET status=$1, notes=$2, updated_at=NOW()
       WHERE id=$3 RETURNING *`,
      [status, notes || booking.notes, id]
    );

    // If cancelled and had a slot, free it up
    if (status === 'cancelled' && booking.slot_id) {
      await query('UPDATE time_slots SET is_booked = false WHERE id = $1', [booking.slot_id]);
    }

    res.json({ message: 'Booking updated', booking: result.rows[0] });
  } catch (err) {
    console.error('UpdateBookingStatus error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/bookings/:id
 */
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT b.*, 
              u.name as user_name, u.phone as user_phone,
              pu.name as provider_name, pu.phone as provider_phone,
              sp.id as provider_id, sp.avg_rating,
              c.name as category_name
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN service_providers sp ON sp.id = b.provider_id
       JOIN users pu ON pu.id = sp.user_id
       JOIN categories c ON c.id = sp.category_id
       WHERE b.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = result.rows[0];

    // Check authorization
    const spResult = await query(
      'SELECT user_id FROM service_providers WHERE id = $1',
      [booking.provider_id]
    );

    const isOwner = booking.user_id === req.user.id;
    const isProvider = spResult.rows[0]?.user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isProvider && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ booking });
  } catch (err) {
    console.error('GetBookingById error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getProviderBookings,
  updateBookingStatus,
  getBookingById
};
