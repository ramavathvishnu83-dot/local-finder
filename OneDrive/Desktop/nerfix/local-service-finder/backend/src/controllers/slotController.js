const { query } = require('../config/db');

/**
 * GET /api/slots/provider/:id
 * Public: get available slots for a provider (next 14 days)
 */
const getProviderSlots = async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    let conditions = [
      'provider_id = $1',
      'slot_date >= CURRENT_DATE',
      'slot_date <= CURRENT_DATE + INTERVAL \'14 days\'',
      'is_booked = false'
    ];
    let params = [id];

    if (date) {
      conditions.push(`slot_date = $2`);
      params.push(date);
    }

    const result = await query(
      `SELECT id, slot_date, start_time, end_time, is_booked
       FROM time_slots
       WHERE ${conditions.join(' AND ')}
       ORDER BY slot_date, start_time`,
      params
    );

    res.json({ slots: result.rows });
  } catch (err) {
    console.error('GetProviderSlots error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/slots
 * Provider: add a time slot
 */
const addSlot = async (req, res) => {
  try {
    const { slot_date, start_time, end_time } = req.body;

    if (!slot_date || !start_time || !end_time) {
      return res.status(400).json({ message: 'Date, start time, and end time are required' });
    }

    // Get provider id
    const spResult = await query(
      'SELECT id FROM service_providers WHERE user_id = $1',
      [req.user.id]
    );
    if (spResult.rows.length === 0) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }
    const providerId = spResult.rows[0].id;

    // Check for duplicate
    const existing = await query(
      `SELECT id FROM time_slots
       WHERE provider_id = $1 AND slot_date = $2 AND start_time = $3`,
      [providerId, slot_date, start_time]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Slot already exists for this time' });
    }

    const result = await query(
      `INSERT INTO time_slots (provider_id, slot_date, start_time, end_time)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [providerId, slot_date, start_time, end_time]
    );

    res.status(201).json({ message: 'Slot added', slot: result.rows[0] });
  } catch (err) {
    console.error('AddSlot error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/slots/bulk
 * Provider: add multiple slots at once (e.g., for a whole week)
 */
const addBulkSlots = async (req, res) => {
  try {
    const { slots } = req.body; // [{ slot_date, start_time, end_time }]

    if (!Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({ message: 'Slots array is required' });
    }

    if (slots.length > 50) {
      return res.status(400).json({ message: 'Maximum 50 slots per request' });
    }

    const spResult = await query(
      'SELECT id FROM service_providers WHERE user_id = $1',
      [req.user.id]
    );
    if (spResult.rows.length === 0) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }
    const providerId = spResult.rows[0].id;

    let inserted = 0;
    let skipped = 0;

    for (const slot of slots) {
      const { slot_date, start_time, end_time } = slot;
      if (!slot_date || !start_time || !end_time) { skipped++; continue; }

      try {
        await query(
          `INSERT INTO time_slots (provider_id, slot_date, start_time, end_time)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT DO NOTHING`,
          [providerId, slot_date, start_time, end_time]
        );
        inserted++;
      } catch {
        skipped++;
      }
    }

    res.status(201).json({ message: `${inserted} slots added, ${skipped} skipped`, inserted, skipped });
  } catch (err) {
    console.error('AddBulkSlots error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/slots/:id
 * Provider: delete an unbooked slot
 */
const deleteSlot = async (req, res) => {
  try {
    const { id } = req.params;

    const spResult = await query(
      'SELECT id FROM service_providers WHERE user_id = $1',
      [req.user.id]
    );
    if (spResult.rows.length === 0) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }
    const providerId = spResult.rows[0].id;

    const slotResult = await query(
      'SELECT id, is_booked FROM time_slots WHERE id = $1 AND provider_id = $2',
      [id, providerId]
    );

    if (slotResult.rows.length === 0) {
      return res.status(404).json({ message: 'Slot not found' });
    }

    if (slotResult.rows[0].is_booked) {
      return res.status(400).json({ message: 'Cannot delete a booked slot' });
    }

    await query('DELETE FROM time_slots WHERE id = $1', [id]);
    res.json({ message: 'Slot deleted' });
  } catch (err) {
    console.error('DeleteSlot error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * GET /api/slots/my
 * Provider: get own slots
 */
const getMySlots = async (req, res) => {
  try {
    const spResult = await query(
      'SELECT id FROM service_providers WHERE user_id = $1',
      [req.user.id]
    );
    if (spResult.rows.length === 0) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }
    const providerId = spResult.rows[0].id;

    const result = await query(
      `SELECT id, slot_date, start_time, end_time, is_booked
       FROM time_slots
       WHERE provider_id = $1
         AND slot_date >= CURRENT_DATE
       ORDER BY slot_date, start_time
       LIMIT 100`,
      [providerId]
    );

    res.json({ slots: result.rows });
  } catch (err) {
    console.error('GetMySlots error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProviderSlots, addSlot, addBulkSlots, deleteSlot, getMySlots };
