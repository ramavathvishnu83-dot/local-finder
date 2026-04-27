-- ============================================================
-- Local Service Finder - PostgreSQL Schema
-- ============================================================

-- Drop tables if they exist (for clean re-runs)
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS time_slots CASCADE;
DROP TABLE IF EXISTS service_providers CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    phone       VARCHAR(20),
    role        VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'provider', 'admin')),
    avatar      VARCHAR(255),
    latitude    DECIMAL(10, 8),
    longitude   DECIMAL(11, 8),
    city        VARCHAR(100),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- CATEGORIES TABLE
-- ============================================================
CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    slug        VARCHAR(100) NOT NULL UNIQUE,
    icon        VARCHAR(50),
    description TEXT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- SERVICE PROVIDERS TABLE
-- ============================================================
CREATE TABLE service_providers (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id     INTEGER NOT NULL REFERENCES categories(id),
    bio             TEXT,
    experience_years INTEGER DEFAULT 0,
    price_type      VARCHAR(20) DEFAULT 'fixed' CHECK (price_type IN ('fixed', 'range', 'hourly')),
    price_min       DECIMAL(10, 2),
    price_max       DECIMAL(10, 2),
    price_fixed     DECIMAL(10, 2),
    availability    VARCHAR(20) DEFAULT 'available' CHECK (availability IN ('available', 'busy', 'offline')),
    is_verified     BOOLEAN DEFAULT FALSE,
    verified_at     TIMESTAMP,
    verified_by     INTEGER REFERENCES users(id),
    latitude        DECIMAL(10, 8),
    longitude       DECIMAL(11, 8),
    city            VARCHAR(100),
    address         TEXT,
    avg_rating      DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews   INTEGER DEFAULT 0,
    total_bookings  INTEGER DEFAULT 0,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TIME SLOTS TABLE
-- ============================================================
CREATE TABLE time_slots (
    id              SERIAL PRIMARY KEY,
    provider_id     INTEGER NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
    slot_date       DATE NOT NULL,
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    is_booked       BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- BOOKINGS TABLE
-- ============================================================
CREATE TABLE bookings (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider_id     INTEGER NOT NULL REFERENCES service_providers(id),
    slot_id         INTEGER REFERENCES time_slots(id),
    status          VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    description     TEXT,
    address         TEXT,
    scheduled_date  DATE,
    scheduled_time  TIME,
    total_price     DECIMAL(10, 2),
    notes           TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- REVIEWS TABLE
-- ============================================================
CREATE TABLE reviews (
    id              SERIAL PRIMARY KEY,
    booking_id      INTEGER NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider_id     INTEGER NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
    rating          INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment         TEXT,
    is_verified     BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_providers_category ON service_providers(category_id);
CREATE INDEX idx_providers_verified ON service_providers(is_verified);
CREATE INDEX idx_providers_availability ON service_providers(availability);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_provider ON bookings(provider_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_reviews_provider ON reviews(provider_id);
CREATE INDEX idx_time_slots_provider ON time_slots(provider_id);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Categories
INSERT INTO categories (name, slug, icon, description) VALUES
('Electrician',  'electrician',  'zap',        'Licensed electricians for all electrical work'),
('Plumber',      'plumber',      'droplets',   'Expert plumbers for pipes, leaks, and installations'),
('Tutor',        'tutor',        'book-open',  'Qualified tutors for all subjects and levels'),
('AC Repair',    'ac-repair',    'wind',       'AC installation, repair, and maintenance'),
('Carpenter',    'carpenter',    'hammer',     'Skilled carpenters for furniture and woodwork');

-- Admin user (password: admin123)
INSERT INTO users (name, email, password, role, city) VALUES
('Admin User', 'admin@localservice.com', '$2b$10$rOzJqQZQZQZQZQZQZQZQZuKQZQZQZQZQZQZQZQZQZQZQZQZQZQZQa', 'admin', 'New York');

-- Note: The admin password hash above is a placeholder.
-- Run the backend seed script to insert a properly hashed password:
--   npm run seed
