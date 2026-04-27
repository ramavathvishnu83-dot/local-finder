const { query } = require('../config/db');

/**
 * GET /api/services/categories
 */
const getCategories = async (req, res) => {
  try {
    const result = await query(
      `SELECT c.*, COUNT(sp.id) as provider_count
       FROM categories c
       LEFT JOIN service_providers sp ON sp.category_id = c.id AND sp.is_verified = true
       GROUP BY c.id
       ORDER BY c.name`
    );
    res.json({ categories: result.rows });
  } catch (err) {
    console.error('GetCategories error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/services/providers
 * Query params: category, city, minPrice, maxPrice, minRating, availability, search, page, limit
 */
const getProviders = async (req, res) => {
  try {
    const {
      category, city, minPrice, maxPrice, minRating,
      availability, search, page = 1, limit = 12,
      lat, lng, radius = 50  // radius in km
    } = req.query;

    let conditions = ['sp.is_verified = true'];
    let params = [];
    let paramIdx = 1;

    if (category) {
      conditions.push(`c.slug = $${paramIdx++}`);
      params.push(category);
    }

    if (city) {
      conditions.push(`LOWER(sp.city) LIKE $${paramIdx++}`);
      params.push(`%${city.toLowerCase()}%`);
    }

    if (minPrice) {
      conditions.push(`(sp.price_fixed >= $${paramIdx} OR sp.price_min >= $${paramIdx})`);
      params.push(parseFloat(minPrice));
      paramIdx++;
    }

    if (maxPrice) {
      conditions.push(`(sp.price_fixed <= $${paramIdx} OR sp.price_max <= $${paramIdx} OR sp.price_min <= $${paramIdx})`);
      params.push(parseFloat(maxPrice));
      paramIdx++;
    }

    if (minRating) {
      conditions.push(`sp.avg_rating >= $${paramIdx++}`);
      params.push(parseFloat(minRating));
    }

    if (availability) {
      conditions.push(`sp.availability = $${paramIdx++}`);
      params.push(availability);
    }

    if (search) {
      conditions.push(`(LOWER(u.name) LIKE $${paramIdx} OR LOWER(sp.bio) LIKE $${paramIdx} OR LOWER(c.name) LIKE $${paramIdx})`);
      params.push(`%${search.toLowerCase()}%`);
      paramIdx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Count total
    const countResult = await query(
      `SELECT COUNT(*) FROM service_providers sp
       JOIN users u ON u.id = sp.user_id
       JOIN categories c ON c.id = sp.category_id
       ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Fetch providers
    const result = await query(
      `SELECT sp.id, sp.bio, sp.experience_years, sp.price_type, sp.price_min, sp.price_max,
              sp.price_fixed, sp.availability, sp.is_verified, sp.avg_rating, sp.total_reviews,
              sp.total_bookings, sp.city, sp.latitude, sp.longitude,
              u.id as user_id, u.name, u.avatar, u.phone,
              c.id as category_id, c.name as category_name, c.slug as category_slug, c.icon as category_icon
       FROM service_providers sp
       JOIN users u ON u.id = sp.user_id
       JOIN categories c ON c.id = sp.category_id
       ${whereClause}
       ORDER BY sp.avg_rating DESC, sp.total_reviews DESC
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      providers: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('GetProviders error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/services/providers/:id
 */
const getProviderById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT sp.id, sp.bio, sp.experience_years, sp.price_type, sp.price_min, sp.price_max,
              sp.price_fixed, sp.availability, sp.is_verified, sp.verified_at, sp.avg_rating,
              sp.total_reviews, sp.total_bookings, sp.city, sp.address, sp.latitude, sp.longitude,
              u.id as user_id, u.name, u.avatar, u.phone, u.email,
              c.id as category_id, c.name as category_name, c.slug as category_slug, c.icon as category_icon
       FROM service_providers sp
       JOIN users u ON u.id = sp.user_id
       JOIN categories c ON c.id = sp.category_id
       WHERE sp.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const provider = result.rows[0];

    // Get recent reviews
    const reviewsResult = await query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              u.name as user_name, u.avatar as user_avatar
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.provider_id = $1
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [id]
    );

    // Get available time slots (next 7 days)
    const slotsResult = await query(
      `SELECT id, slot_date, start_time, end_time, is_booked
       FROM time_slots
       WHERE provider_id = $1
         AND slot_date >= CURRENT_DATE
         AND slot_date <= CURRENT_DATE + INTERVAL '7 days'
         AND is_booked = false
       ORDER BY slot_date, start_time`,
      [id]
    );

    res.json({
      provider,
      reviews: reviewsResult.rows,
      timeSlots: slotsResult.rows
    });
  } catch (err) {
    console.error('GetProviderById error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/services/provider-profile
 * Create provider profile (for users with role=provider)
 */
const createProviderProfile = async (req, res) => {
  try {
    const {
      category_id, bio, experience_years, price_type,
      price_min, price_max, price_fixed, city, address, latitude, longitude
    } = req.body;

    if (req.user.role !== 'provider') {
      return res.status(403).json({ message: 'Only providers can create a profile' });
    }

    // Check if profile already exists
    const existing = await query(
      'SELECT id FROM service_providers WHERE user_id = $1',
      [req.user.id]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Provider profile already exists' });
    }

    const result = await query(
      `INSERT INTO service_providers
         (user_id, category_id, bio, experience_years, price_type, price_min, price_max, price_fixed,
          city, address, latitude, longitude)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING *`,
      [req.user.id, category_id, bio, experience_years || 0, price_type || 'fixed',
       price_min || null, price_max || null, price_fixed || null,
       city, address, latitude || null, longitude || null]
    );

    res.status(201).json({
      message: 'Provider profile created. Awaiting admin verification.',
      provider: result.rows[0]
    });
  } catch (err) {
    console.error('CreateProviderProfile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PATCH /api/services/provider-profile
 * Update own provider profile
 */
const updateProviderProfile = async (req, res) => {
  try {
    const {
      bio, experience_years, price_type, price_min, price_max,
      price_fixed, availability, city, address
    } = req.body;

    const result = await query(
      `UPDATE service_providers
       SET bio=$1, experience_years=$2, price_type=$3, price_min=$4, price_max=$5,
           price_fixed=$6, availability=$7, city=$8, address=$9, updated_at=NOW()
       WHERE user_id=$10
       RETURNING *`,
      [bio, experience_years, price_type, price_min, price_max, price_fixed, availability, city, address, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }

    res.json({ message: 'Profile updated', provider: result.rows[0] });
  } catch (err) {
    console.error('UpdateProviderProfile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/services/my-profile
 * Get own provider profile
 */
const getMyProviderProfile = async (req, res) => {
  try {
    const result = await query(
      `SELECT sp.*, c.name as category_name, c.slug as category_slug
       FROM service_providers sp
       JOIN categories c ON c.id = sp.category_id
       WHERE sp.user_id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No provider profile found' });
    }

    res.json({ provider: result.rows[0] });
  } catch (err) {
    console.error('GetMyProviderProfile error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getCategories,
  getProviders,
  getProviderById,
  createProviderProfile,
  updateProviderProfile,
  getMyProviderProfile
};
