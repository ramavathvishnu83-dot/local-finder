// ─── Mock Data ────────────────────────────────────────────────────────────────

export const CATEGORIES = [
  { id: 1, name: 'Electrician',  slug: 'electrician',  icon: 'zap',       description: 'Licensed electricians for all electrical work',   provider_count: 12 },
  { id: 2, name: 'Plumber',      slug: 'plumber',      icon: 'droplets',  description: 'Expert plumbers for pipes, leaks & installations', provider_count: 9  },
  { id: 3, name: 'Tutor',        slug: 'tutor',        icon: 'book-open', description: 'Qualified tutors for all subjects and levels',     provider_count: 15 },
  { id: 4, name: 'AC Repair',    slug: 'ac-repair',    icon: 'wind',      description: 'AC installation, repair, and maintenance',         provider_count: 7  },
  { id: 5, name: 'Carpenter',    slug: 'carpenter',    icon: 'hammer',    description: 'Skilled carpenters for furniture and woodwork',    provider_count: 6  },
];

export const PROVIDERS = [
  {
    id: 1, name: 'Mike Johnson', user_id: 10,
    category_id: 1, category_name: 'Electrician', category_slug: 'electrician', category_icon: 'zap',
    bio: 'Licensed electrician with 10+ years experience. Specializing in residential and commercial wiring, panel upgrades, and smart home installations.',
    experience_years: 10, price_type: 'range', price_min: 80, price_max: 200, price_fixed: null,
    availability: 'available', is_verified: true, avg_rating: 4.9, total_reviews: 127, total_bookings: 340,
    city: 'New York', address: 'Manhattan, NY', phone: '555-0201', email: 'mike@example.com',
    latitude: 40.758, longitude: -73.985,
  },
  {
    id: 2, name: 'Sarah Williams', user_id: 11,
    category_id: 2, category_name: 'Plumber', category_slug: 'plumber', category_icon: 'droplets',
    bio: 'Expert plumber for all your pipe and drainage needs. Available 24/7 for emergencies. 8 years of experience in residential plumbing.',
    experience_years: 8, price_type: 'hourly', price_min: 60, price_max: 120, price_fixed: null,
    availability: 'available', is_verified: true, avg_rating: 4.7, total_reviews: 89, total_bookings: 210,
    city: 'New York', address: 'Brooklyn, NY', phone: '555-0202', email: 'sarah@example.com',
    latitude: 40.748, longitude: -73.968,
  },
  {
    id: 3, name: 'Dr. Emily Chen', user_id: 12,
    category_id: 3, category_name: 'Tutor', category_slug: 'tutor', category_icon: 'book-open',
    bio: 'PhD in Mathematics from MIT. Tutoring students from middle school to college level. Specializing in Calculus, Statistics, and SAT prep.',
    experience_years: 6, price_type: 'hourly', price_min: 50, price_max: 100, price_fixed: null,
    availability: 'available', is_verified: true, avg_rating: 5.0, total_reviews: 203, total_bookings: 450,
    city: 'New York', address: 'Upper East Side, NY', phone: '555-0203', email: 'emily@example.com',
    latitude: 40.728, longitude: -73.794,
  },
  {
    id: 4, name: 'Carlos Rivera', user_id: 13,
    category_id: 4, category_name: 'AC Repair', category_slug: 'ac-repair', category_icon: 'wind',
    bio: 'Certified HVAC technician with 12 years experience. Installation, repair, and maintenance of all AC brands. Same-day service available.',
    experience_years: 12, price_type: 'range', price_min: 100, price_max: 300, price_fixed: null,
    availability: 'busy', is_verified: true, avg_rating: 4.6, total_reviews: 74, total_bookings: 180,
    city: 'New York', address: 'Queens, NY', phone: '555-0204', email: 'carlos@example.com',
    latitude: 40.689, longitude: -74.044,
  },
  {
    id: 5, name: 'David Park', user_id: 14,
    category_id: 5, category_name: 'Carpenter', category_slug: 'carpenter', category_icon: 'hammer',
    bio: 'Master carpenter with 15 years experience. Specializing in custom furniture, kitchen cabinets, and full home renovations. Quality guaranteed.',
    experience_years: 15, price_type: 'range', price_min: 150, price_max: 500, price_fixed: null,
    availability: 'available', is_verified: true, avg_rating: 4.8, total_reviews: 156, total_bookings: 290,
    city: 'New York', address: 'Bronx, NY', phone: '555-0205', email: 'david@example.com',
    latitude: 40.761, longitude: -73.977,
  },
  {
    id: 6, name: 'Lisa Thompson', user_id: 15,
    category_id: 1, category_name: 'Electrician', category_slug: 'electrician', category_icon: 'zap',
    bio: 'Residential electrician specializing in smart home installations, EV charger setup, and panel upgrades. Licensed and insured.',
    experience_years: 7, price_type: 'fixed', price_min: null, price_max: null, price_fixed: 150,
    availability: 'available', is_verified: true, avg_rating: 4.5, total_reviews: 62, total_bookings: 140,
    city: 'New York', address: 'Staten Island, NY', phone: '555-0206', email: 'lisa@example.com',
    latitude: 40.754, longitude: -73.984,
  },
  {
    id: 7, name: 'James Wilson', user_id: 16,
    category_id: 2, category_name: 'Plumber', category_slug: 'plumber', category_icon: 'droplets',
    bio: 'Commercial and residential plumber. Expert in water heater installation, bathroom remodels, and sewer line repair.',
    experience_years: 11, price_type: 'range', price_min: 80, price_max: 180, price_fixed: null,
    availability: 'available', is_verified: true, avg_rating: 4.4, total_reviews: 45, total_bookings: 120,
    city: 'New York', address: 'Harlem, NY', phone: '555-0207', email: 'james@example.com',
    latitude: 40.812, longitude: -73.945,
  },
  {
    id: 8, name: 'Priya Sharma', user_id: 17,
    category_id: 3, category_name: 'Tutor', category_slug: 'tutor', category_icon: 'book-open',
    bio: 'Experienced science and chemistry tutor. Helped 200+ students improve their grades. Online and in-person sessions available.',
    experience_years: 5, price_type: 'hourly', price_min: 40, price_max: 80, price_fixed: null,
    availability: 'available', is_verified: true, avg_rating: 4.8, total_reviews: 91, total_bookings: 200,
    city: 'New York', address: 'Flushing, NY', phone: '555-0208', email: 'priya@example.com',
    latitude: 40.767, longitude: -73.833,
  },
];

export const REVIEWS = {
  1: [
    { id: 1, rating: 5, comment: 'Mike was fantastic! Fixed our electrical panel quickly and professionally. Highly recommend.', user_name: 'Alice M.', created_at: '2026-04-15T10:00:00Z' },
    { id: 2, rating: 5, comment: 'Very knowledgeable and clean work. Will definitely hire again.', user_name: 'Bob K.', created_at: '2026-04-10T14:00:00Z' },
    { id: 3, rating: 4, comment: 'Great service, arrived on time and explained everything clearly.', user_name: 'Carol T.', created_at: '2026-04-05T09:00:00Z' },
  ],
  2: [
    { id: 4, rating: 5, comment: 'Sarah fixed our burst pipe at midnight. Absolute lifesaver!', user_name: 'Dan R.', created_at: '2026-04-12T22:00:00Z' },
    { id: 5, rating: 4, comment: 'Professional and fair pricing. Would use again.', user_name: 'Eve S.', created_at: '2026-04-08T11:00:00Z' },
  ],
  3: [
    { id: 6, rating: 5, comment: 'Dr. Chen is an amazing tutor. My son went from C to A in calculus!', user_name: 'Frank L.', created_at: '2026-04-14T16:00:00Z' },
    { id: 7, rating: 5, comment: 'Patient, thorough, and incredibly knowledgeable. Best tutor ever.', user_name: 'Grace W.', created_at: '2026-04-11T15:00:00Z' },
    { id: 8, rating: 5, comment: 'Helped me ace my SATs. Cannot recommend enough!', user_name: 'Henry P.', created_at: '2026-04-07T13:00:00Z' },
  ],
  4: [
    { id: 9, rating: 5, comment: 'Carlos serviced our AC perfectly. Very professional.', user_name: 'Iris N.', created_at: '2026-04-13T10:00:00Z' },
    { id: 10, rating: 4, comment: 'Good work, fair price. AC is running great now.', user_name: 'Jack O.', created_at: '2026-04-09T12:00:00Z' },
  ],
  5: [
    { id: 11, rating: 5, comment: 'David built us a beautiful custom kitchen. Exceeded expectations!', user_name: 'Karen Q.', created_at: '2026-04-16T09:00:00Z' },
    { id: 12, rating: 5, comment: 'Incredible craftsmanship. Our new furniture is stunning.', user_name: 'Leo V.', created_at: '2026-04-12T14:00:00Z' },
  ],
};

// Generate time slots for next 7 days
const generateSlots = () => {
  const slots = [];
  const today = new Date();
  let id = 1;
  for (let d = 1; d <= 7; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    const dateStr = date.toISOString().split('T')[0];
    [['09:00','10:00'],['10:00','11:00'],['11:00','12:00'],['14:00','15:00'],['15:00','16:00'],['16:00','17:00']].forEach(([s, e]) => {
      slots.push({ id: id++, slot_date: dateStr, start_time: s, end_time: e, is_booked: false });
    });
  }
  return slots;
};

export const TIME_SLOTS = generateSlots();

export const MY_BOOKINGS = [
  {
    id: 1, status: 'completed',
    provider_id: 1, provider_name: 'Mike Johnson', provider_phone: '555-0201',
    category_name: 'Electrician', category_icon: 'zap',
    scheduled_date: '2026-04-20', scheduled_time: '10:00:00',
    address: '123 Main St, New York, NY', description: 'Fix kitchen outlet',
    total_price: '120.00', review_id: 1, avg_rating: 4.9,
  },
  {
    id: 2, status: 'confirmed',
    provider_id: 2, provider_name: 'Sarah Williams', provider_phone: '555-0202',
    category_name: 'Plumber', category_icon: 'droplets',
    scheduled_date: '2026-04-30', scheduled_time: '14:00:00',
    address: '123 Main St, New York, NY', description: 'Fix leaking bathroom pipe',
    total_price: '90.00', review_id: null, avg_rating: 4.7,
  },
  {
    id: 3, status: 'pending',
    provider_id: 3, provider_name: 'Dr. Emily Chen', provider_phone: '555-0203',
    category_name: 'Tutor', category_icon: 'book-open',
    scheduled_date: '2026-05-02', scheduled_time: '16:00:00',
    address: '123 Main St, New York, NY', description: 'Calculus tutoring session',
    total_price: '75.00', review_id: null, avg_rating: 5.0,
  },
  {
    id: 4, status: 'cancelled',
    provider_id: 4, provider_name: 'Carlos Rivera', provider_phone: '555-0204',
    category_name: 'AC Repair', category_icon: 'wind',
    scheduled_date: '2026-04-18', scheduled_time: '11:00:00',
    address: '123 Main St, New York, NY', description: 'AC not cooling properly',
    total_price: '150.00', review_id: null, avg_rating: 4.6,
  },
];

export const ADMIN_STATS = {
  totalUsers: 1284,
  totalProviders: 47,
  pendingVerification: 3,
  totalBookings: 3920,
  totalReviews: 2156,
  bookingsByStatus: [
    { status: 'pending', count: '124' },
    { status: 'confirmed', count: '89' },
    { status: 'completed', count: '3580' },
    { status: 'cancelled', count: '127' },
  ],
};

export const ADMIN_PROVIDERS = [
  { id: 1, name: 'Mike Johnson',   email: 'mike@example.com',   category_name: 'Electrician', city: 'New York', is_verified: true,  avg_rating: 4.9, total_bookings: 340, created_at: '2025-01-10' },
  { id: 2, name: 'Sarah Williams', email: 'sarah@example.com',  category_name: 'Plumber',     city: 'New York', is_verified: true,  avg_rating: 4.7, total_bookings: 210, created_at: '2025-02-14' },
  { id: 3, name: 'Dr. Emily Chen', email: 'emily@example.com',  category_name: 'Tutor',       city: 'New York', is_verified: true,  avg_rating: 5.0, total_bookings: 450, created_at: '2025-01-22' },
  { id: 4, name: 'Carlos Rivera',  email: 'carlos@example.com', category_name: 'AC Repair',   city: 'New York', is_verified: true,  avg_rating: 4.6, total_bookings: 180, created_at: '2025-03-05' },
  { id: 5, name: 'David Park',     email: 'david@example.com',  category_name: 'Carpenter',   city: 'New York', is_verified: true,  avg_rating: 4.8, total_bookings: 290, created_at: '2025-02-28' },
  { id: 6, name: 'Tom Bradley',    email: 'tom@example.com',    category_name: 'Electrician', city: 'New York', is_verified: false, avg_rating: 0,   total_bookings: 0,   created_at: '2026-04-25' },
  { id: 7, name: 'Nina Patel',     email: 'nina@example.com',   category_name: 'Tutor',       city: 'New York', is_verified: false, avg_rating: 0,   total_bookings: 0,   created_at: '2026-04-26' },
  { id: 8, name: 'Omar Hassan',    email: 'omar@example.com',   category_name: 'Plumber',     city: 'New York', is_verified: false, avg_rating: 0,   total_bookings: 0,   created_at: '2026-04-27' },
];

export const ADMIN_USERS = [
  { id: 1,  name: 'John Doe',       email: 'john@example.com',    role: 'user',     city: 'New York',    created_at: '2025-06-01' },
  { id: 2,  name: 'Jane Smith',     email: 'jane@example.com',    role: 'user',     city: 'Brooklyn',    created_at: '2025-07-15' },
  { id: 3,  name: 'Robert Brown',   email: 'robert@example.com',  role: 'user',     city: 'Queens',      created_at: '2025-08-20' },
  { id: 4,  name: 'Maria Garcia',   email: 'maria@example.com',   role: 'user',     city: 'Bronx',       created_at: '2025-09-10' },
  { id: 5,  name: 'Mike Johnson',   email: 'mike@example.com',    role: 'provider', city: 'New York',    created_at: '2025-01-10' },
  { id: 6,  name: 'Sarah Williams', email: 'sarah@example.com',   role: 'provider', city: 'Brooklyn',    created_at: '2025-02-14' },
  { id: 7,  name: 'Admin User',     email: 'admin@example.com',   role: 'admin',    city: 'New York',    created_at: '2025-01-01' },
  { id: 8,  name: 'Chris Lee',      email: 'chris@example.com',   role: 'user',     city: 'Manhattan',   created_at: '2025-10-05' },
  { id: 9,  name: 'Amy Chen',       email: 'amy@example.com',     role: 'user',     city: 'Staten Island',created_at: '2025-11-12' },
  { id: 10, name: 'Tom Bradley',    email: 'tom@example.com',     role: 'provider', city: 'New York',    created_at: '2026-04-25' },
];

export const ADMIN_BOOKINGS = [
  { id: 1,  user_name: 'John Doe',     provider_name: 'Mike Johnson',   category_name: 'Electrician', scheduled_date: '2026-04-20', total_price: '120.00', status: 'completed' },
  { id: 2,  user_name: 'Jane Smith',   provider_name: 'Sarah Williams', category_name: 'Plumber',     scheduled_date: '2026-04-22', total_price: '90.00',  status: 'completed' },
  { id: 3,  user_name: 'Robert Brown', provider_name: 'Dr. Emily Chen', category_name: 'Tutor',       scheduled_date: '2026-04-25', total_price: '75.00',  status: 'confirmed' },
  { id: 4,  user_name: 'Maria Garcia', provider_name: 'Carlos Rivera',  category_name: 'AC Repair',   scheduled_date: '2026-04-28', total_price: '200.00', status: 'pending'   },
  { id: 5,  user_name: 'Chris Lee',    provider_name: 'David Park',     category_name: 'Carpenter',   scheduled_date: '2026-04-18', total_price: '350.00', status: 'completed' },
  { id: 6,  user_name: 'Amy Chen',     provider_name: 'Lisa Thompson',  category_name: 'Electrician', scheduled_date: '2026-04-30', total_price: '150.00', status: 'confirmed' },
  { id: 7,  user_name: 'John Doe',     provider_name: 'James Wilson',   category_name: 'Plumber',     scheduled_date: '2026-05-02', total_price: '110.00', status: 'pending'   },
  { id: 8,  user_name: 'Jane Smith',   provider_name: 'Priya Sharma',   category_name: 'Tutor',       scheduled_date: '2026-04-15', total_price: '60.00',  status: 'cancelled' },
];
