const { query } = require('../config/db');

/**
 * GET /api/admin/stats
 */
const getStats = async (req, res) => {
  try {
    const [users, providers, bookings, reviews] = await Promise.all([
      query('SELECT COUNT(*) FROM users WHERE role = $1', ['user']),
      query('SELECT COUNT(*) FROM service_providers'),
      query('SELECT COUNT(*) FROM bookings'),
      query('SELECT COUNT(*) FROM reviews'),
    ]);

    const pendingProviders = await query(
      'SELECT COUNT(*) FROM service_providers WHERE is_verified = false'
    );

    const bookingsByStatus = await query(
      `SELECT status, COUNT(*) as count FROM bookings GROUP BY status`
    );

    res.json({
      stats: {
        totalUsers: parseInt(users.rows[0].count),
        totalProviders: parseInt(providers.rows[0].count),
        pendingVerification: parseInt(pendingProviders.rows[0].count),
        totalBookings: parseInt(bookings.rows[0].count),
        totalReviews: parseInt(reviews.rows[0].count),
        bookingsByStatus: bookingsByStatus.rows
      }
    });
  } catch (err) {
    console.error('GetStats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/admin/providers
 */
const getAllProviders = async (req, res) => {
  try {
    const { verified, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = [];
    let params = [];
    let paramIdx = 1;

    if (verified !== undefined) {
      conditions.push(`sp.is_verified = $${paramIdx++}`);
      params.push(verified === 'true');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(
      `SELECT COUNT(*) FROM service_providers sp ${whereClause}`,
      params
    );

    const result = await query(
      `SELECT sp.id, sp.is_verified, sp.verified_at, sp.availability, sp.avg_rating,
              sp.total_reviews, sp.total_bookings, sp.city, sp.created_at,
              u.id as user_id, u.name, u.email, u.phone, u.avatar,
              c.name as category_name, c.slug as category_slug
       FROM service_providers sp
       JOIN users u ON u.id = sp.user_id
       JOIN categories c ON c.id = sp.category_id
       ${whereClause}
       ORDER BY sp.created_at DESC
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      providers: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (err) {
    console.error('GetAllProviders error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PATCH /api/admin/providers/:id/verify
 */
const verifyProvider = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'approve' or 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Action must be approve or reject' });
    }

    const isVerified = action === 'approve';

    const result = await query(
      `UPDATE service_providers
       SET is_verified = $1, verified_at = $2, verified_by = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [isVerified, isVerified ? new Date() : null, req.user.id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    res.json({
      message: `Provider ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      provider: result.rows[0]
    });
  } catch (err) {
    console.error('VerifyProvider error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/admin/users
 */
const getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = [];
    let params = [];
    let paramIdx = 1;

    if (role) {
      conditions.push(`role = $${paramIdx++}`);
      params.push(role);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(
      `SELECT COUNT(*) FROM users ${whereClause}`,
      params
    );

    const result = await query(
      `SELECT id, name, email, role, city, phone, avatar, created_at
       FROM users
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      users: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (err) {
    console.error('GetAllUsers error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/admin/bookings
 */
const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = [];
    let params = [];
    let paramIdx = 1;

    if (status) {
      conditions.push(`b.status = $${paramIdx++}`);
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(
      `SELECT COUNT(*) FROM bookings b ${whereClause}`,
      params
    );

    const result = await query(
      `SELECT b.id, b.status, b.scheduled_date, b.scheduled_time, b.total_price, b.created_at,
              u.name as user_name, u.email as user_email,
              pu.name as provider_name,
              c.name as category_name
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN service_providers sp ON sp.id = b.provider_id
       JOIN users pu ON pu.id = sp.user_id
       JOIN categories c ON c.id = sp.category_id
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
    console.error('GetAllBookings error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting self
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id, name', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted', user: result.rows[0] });
  } catch (err) {
    console.error('DeleteUser error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getStats,
  getAllProviders,
  verifyProvider,
  getAllUsers,
  getAllBookings,
  deleteUser
};
