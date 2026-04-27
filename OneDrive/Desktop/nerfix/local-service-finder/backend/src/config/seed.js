/**
 * Seed script - inserts demo data with properly hashed passwords
 * Run: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const { query, pool } = require('./db');

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Hash passwords
    const adminHash    = await bcrypt.hash('admin123', 10);
    const userHash     = await bcrypt.hash('user123', 10);
    const providerHash = await bcrypt.hash('provider123', 10);

    // Update admin password (inserted by schema.sql)
    await query(`DELETE FROM users WHERE email = 'admin@localservice.com'`);
    const adminResult = await query(
      `INSERT INTO users (name, email, password, role, city, phone)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      ['Admin User', 'admin@localservice.com', adminHash, 'admin', 'New York', '555-0100']
    );
    const adminId = adminResult.rows[0].id;
    console.log('✅ Admin user created');

    // Demo regular user
    await query(`DELETE FROM users WHERE email = 'john@example.com'`);
    const userResult = await query(
      `INSERT INTO users (name, email, password, role, city, phone, latitude, longitude)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      ['John Doe', 'john@example.com', userHash, 'user', 'New York', '555-0101', 40.7128, -74.0060]
    );
    const userId = userResult.rows[0].id;
    console.log('✅ Demo user created');

    // Get category IDs
    const cats = await query('SELECT id, slug FROM categories');
    const catMap = {};
    cats.rows.forEach(c => { catMap[c.slug] = c.id; });

    // Demo providers
    const providers = [
      {
        name: 'Mike Johnson', email: 'mike@example.com', phone: '555-0201',
        city: 'New York', lat: 40.7580, lng: -73.9855,
        category: 'electrician', bio: 'Licensed electrician with 10+ years experience. Specializing in residential and commercial wiring.',
        exp: 10, priceType: 'range', priceMin: 80, priceMax: 200, availability: 'available'
      },
      {
        name: 'Sarah Williams', email: 'sarah@example.com', phone: '555-0202',
        city: 'New York', lat: 40.7489, lng: -73.9680,
        category: 'plumber', bio: 'Expert plumber for all your pipe and drainage needs. Available 24/7 for emergencies.',
        exp: 8, priceType: 'hourly', priceMin: 60, priceMax: 120, availability: 'available'
      },
      {
        name: 'Dr. Emily Chen', email: 'emily@example.com', phone: '555-0203',
        city: 'New York', lat: 40.7282, lng: -73.7949,
        category: 'tutor', bio: 'PhD in Mathematics. Tutoring students from middle school to college level.',
        exp: 6, priceType: 'hourly', priceMin: 50, priceMax: 100, availability: 'available'
      },
      {
        name: 'Carlos Rivera', email: 'carlos@example.com', phone: '555-0204',
        city: 'New York', lat: 40.6892, lng: -74.0445,
        category: 'ac-repair', bio: 'Certified HVAC technician. Installation, repair, and maintenance of all AC brands.',
        exp: 12, priceType: 'range', priceMin: 100, priceMax: 300, availability: 'busy'
      },
      {
        name: 'David Park', email: 'david@example.com', phone: '555-0205',
        city: 'New York', lat: 40.7614, lng: -73.9776,
        category: 'carpenter', bio: 'Master carpenter specializing in custom furniture, cabinets, and home renovations.',
        exp: 15, priceType: 'range', priceMin: 150, priceMax: 500, availability: 'available'
      },
      {
        name: 'Lisa Thompson', email: 'lisa@example.com', phone: '555-0206',
        city: 'New York', lat: 40.7549, lng: -73.9840,
        category: 'electrician', bio: 'Residential electrician specializing in smart home installations and panel upgrades.',
        exp: 7, priceType: 'fixed', priceMin: null, priceMax: null, availability: 'available', priceFixed: 150
      },
    ];

    for (const p of providers) {
      await query(`DELETE FROM users WHERE email = $1`, [p.email]);
      const uRes = await query(
        `INSERT INTO users (name, email, password, role, city, phone, latitude, longitude)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [p.name, p.email, providerHash, 'provider', p.city, p.phone, p.lat, p.lng]
      );
      const pUserId = uRes.rows[0].id;

      const spRes = await query(
        `INSERT INTO service_providers
           (user_id, category_id, bio, experience_years, price_type, price_min, price_max, price_fixed,
            availability, is_verified, verified_at, verified_by, latitude, longitude, city, avg_rating, total_reviews)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING id`,
        [
          pUserId, catMap[p.category], p.bio, p.exp,
          p.priceType, p.priceMin, p.priceMax, p.priceFixed || null,
          p.availability, true, new Date(), adminId,
          p.lat, p.lng, p.city,
          (Math.random() * 2 + 3).toFixed(2),
          Math.floor(Math.random() * 30 + 5)
        ]
      );
      const spId = spRes.rows[0].id;

      // Add time slots for next 7 days
      const today = new Date();
      for (let d = 1; d <= 7; d++) {
        const slotDate = new Date(today);
        slotDate.setDate(today.getDate() + d);
        const dateStr = slotDate.toISOString().split('T')[0];
        const slots = [
          ['09:00', '10:00'], ['10:00', '11:00'], ['11:00', '12:00'],
          ['14:00', '15:00'], ['15:00', '16:00'], ['16:00', '17:00']
        ];
        for (const [start, end] of slots) {
          await query(
            `INSERT INTO time_slots (provider_id, slot_date, start_time, end_time) VALUES ($1,$2,$3,$4)`,
            [spId, dateStr, start, end]
          );
        }
      }
    }
    console.log('✅ Demo providers created with time slots');

    // Demo booking + review
    const provRes = await query(`SELECT id FROM service_providers LIMIT 1`);
    const spId = provRes.rows[0].id;
    const bookRes = await query(
      `INSERT INTO bookings (user_id, provider_id, status, description, address, scheduled_date, scheduled_time, total_price)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [userId, spId, 'completed', 'Fix kitchen outlet', '123 Main St, New York', '2026-04-20', '10:00', 120.00]
    );
    const bookId = bookRes.rows[0].id;

    await query(
      `INSERT INTO reviews (booking_id, user_id, provider_id, rating, comment)
       VALUES ($1,$2,$3,$4,$5)`,
      [bookId, userId, spId, 5, 'Excellent work! Very professional and on time.']
    );

    // Update provider avg rating
    await query(
      `UPDATE service_providers SET avg_rating = 5.0, total_reviews = 1 WHERE id = $1`,
      [spId]
    );

    console.log('✅ Demo booking and review created');
    console.log('\n🎉 Seed complete!');
    console.log('   Admin:    admin@localservice.com / admin123');
    console.log('   User:     john@example.com / user123');
    console.log('   Provider: mike@example.com / provider123');

  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    await pool.end();
  }
}

seed();
