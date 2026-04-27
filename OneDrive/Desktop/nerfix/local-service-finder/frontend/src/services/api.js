/**
 * Mock API — no backend or database needed.
 * All data is served from mockData.js in memory.
 */
import {
  CATEGORIES, PROVIDERS, REVIEWS, TIME_SLOTS,
  MY_BOOKINGS, ADMIN_STATS, ADMIN_PROVIDERS, ADMIN_USERS, ADMIN_BOOKINGS
} from './mockData';

// Simulate async network delay
const delay = (ms = 200) => new Promise(r => setTimeout(r, ms));

// In-memory mutable state
let providers = [...ADMIN_PROVIDERS];
let users     = [...ADMIN_USERS];
let bookings  = [...MY_BOOKINGS];
let adminBookings = [...ADMIN_BOOKINGS];
let reviews   = { ...REVIEWS };
let nextBookingId = 10;

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: async (data) => { await delay(); return { data: { token: 'mock', user: { ...data, id: 99, role: data.role || 'user' } } }; },
  login:    async (data) => { await delay(); return { data: { token: 'mock', user: { id: 1, name: 'John Doe', email: data.email, role: 'user' } } }; },
  getMe:    async ()     => { await delay(); return { data: { user: { id: 1, name: 'John Doe', email: 'john@example.com', role: 'user', city: 'New York' } } }; },
  updateProfile: async (data) => { await delay(); return { data: { user: data } }; },
};

// ── Services ──────────────────────────────────────────────────────────────────
export const servicesAPI = {
  getCategories: async () => {
    await delay();
    return { data: { categories: CATEGORIES } };
  },

  getProviders: async (params = {}) => {
    await delay(300);
    let list = [...PROVIDERS];
    if (params.category)     list = list.filter(p => p.category_slug === params.category);
    if (params.search)       list = list.filter(p => p.name.toLowerCase().includes(params.search.toLowerCase()) || p.category_name.toLowerCase().includes(params.search.toLowerCase()));
    if (params.availability) list = list.filter(p => p.availability === params.availability);
    if (params.minRating)    list = list.filter(p => p.avg_rating >= parseFloat(params.minRating));
    if (params.maxPrice)     list = list.filter(p => (p.price_fixed || p.price_min || 0) <= parseFloat(params.maxPrice));
    const page  = parseInt(params.page)  || 1;
    const limit = parseInt(params.limit) || 12;
    const total = list.length;
    const paged = list.slice((page - 1) * limit, page * limit);
    return { data: { providers: paged, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } } };
  },

  getProviderById: async (id) => {
    await delay(200);
    const provider = PROVIDERS.find(p => p.id === parseInt(id));
    if (!provider) throw { response: { data: { message: 'Provider not found' } } };
    return { data: { provider, reviews: reviews[parseInt(id)] || [], timeSlots: TIME_SLOTS.slice(0, 30) } };
  },

  createProviderProfile: async (data) => { await delay(); return { data: { message: 'Profile submitted for review', provider: data } }; },
  updateProviderProfile: async (data) => { await delay(); return { data: { message: 'Profile updated', provider: data } }; },
  getMyProfile: async () => {
    await delay();
    return { data: { provider: { ...PROVIDERS[0], category_name: 'Electrician', category_slug: 'electrician' } } };
  },
};

// ── Bookings ──────────────────────────────────────────────────────────────────
export const bookingsAPI = {
  create: async (data) => {
    await delay(400);
    const provider = PROVIDERS.find(p => p.id === parseInt(data.provider_id));
    const newBooking = {
      id: nextBookingId++,
      status: 'pending',
      provider_id: data.provider_id,
      provider_name: provider?.name || 'Provider',
      provider_phone: provider?.phone || '',
      category_name: provider?.category_name || '',
      category_icon: provider?.category_icon || 'zap',
      scheduled_date: data.scheduled_date,
      scheduled_time: data.scheduled_time || '10:00:00',
      address: data.address,
      description: data.description,
      total_price: provider?.price_fixed || provider?.price_min || '100.00',
      review_id: null,
      avg_rating: provider?.avg_rating || 4.5,
    };
    bookings = [newBooking, ...bookings];
    return { data: { message: 'Booking created', booking: newBooking } };
  },

  getMyBookings: async (params = {}) => {
    await delay(200);
    let list = [...bookings];
    if (params.status) list = list.filter(b => b.status === params.status);
    return { data: { bookings: list, pagination: { total: list.length, page: 1, limit: 10 } } };
  },

  getProviderBookings: async (params = {}) => {
    await delay(200);
    let list = [...bookings];
    if (params.status) list = list.filter(b => b.status === params.status);
    return { data: { bookings: list.map(b => ({ ...b, user_name: 'John Doe', user_email: 'john@example.com', user_phone: '555-0101' })) } };
  },

  getById: async (id) => {
    await delay();
    const b = bookings.find(b => b.id === parseInt(id));
    return { data: { booking: b } };
  },

  updateStatus: async (id, { status }) => {
    await delay(300);
    bookings = bookings.map(b => b.id === parseInt(id) ? { ...b, status } : b);
    adminBookings = adminBookings.map(b => b.id === parseInt(id) ? { ...b, status } : b);
    return { data: { message: 'Updated', booking: bookings.find(b => b.id === parseInt(id)) } };
  },
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsAPI = {
  create: async ({ booking_id, rating, comment }) => {
    await delay(300);
    bookings = bookings.map(b => b.id === parseInt(booking_id) ? { ...b, review_id: Date.now() } : b);
    return { data: { message: 'Review submitted', review: { id: Date.now(), rating, comment } } };
  },

  getProviderReviews: async (id, params = {}) => {
    await delay(200);
    const list = reviews[parseInt(id)] || [];
    return { data: { reviews: list, distribution: [], pagination: { total: list.length, page: 1, limit: 10 } } };
  },
};

// ── Slots ─────────────────────────────────────────────────────────────────────
export const slotsAPI = {
  getProviderSlots: async (id) => { await delay(); return { data: { slots: TIME_SLOTS } }; },
  getMySlots:       async ()   => { await delay(); return { data: { slots: TIME_SLOTS.slice(0, 18) } }; },
  addSlot:          async (data) => { await delay(); return { data: { message: 'Slot added', slot: { ...data, id: Date.now(), is_booked: false } } }; },
  addBulkSlots:     async (slots) => { await delay(); return { data: { message: `${slots.length} slots added`, inserted: slots.length, skipped: 0 } }; },
  deleteSlot:       async (id) => { await delay(); return { data: { message: 'Slot deleted' } }; },
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats: async () => {
    await delay(200);
    return { data: { stats: ADMIN_STATS } };
  },

  getProviders: async (params = {}) => {
    await delay(200);
    let list = [...providers];
    if (params.verified === 'true')  list = list.filter(p => p.is_verified);
    if (params.verified === 'false') list = list.filter(p => !p.is_verified);
    return { data: { providers: list, pagination: { total: list.length, page: 1, limit: 20 } } };
  },

  verifyProvider: async (id, action) => {
    await delay(300);
    providers = providers.map(p =>
      p.id === parseInt(id) ? { ...p, is_verified: action === 'approve' } : p
    );
    return { data: { message: `Provider ${action === 'approve' ? 'approved' : 'rejected'}` } };
  },

  getUsers: async () => {
    await delay(200);
    return { data: { users, pagination: { total: users.length, page: 1, limit: 20 } } };
  },

  deleteUser: async (id) => {
    await delay(300);
    users = users.filter(u => u.id !== parseInt(id));
    return { data: { message: 'User deleted' } };
  },

  getBookings: async () => {
    await delay(200);
    return { data: { bookings: adminBookings, pagination: { total: adminBookings.length, page: 1, limit: 20 } } };
  },
};

export default { authAPI, servicesAPI, bookingsAPI, reviewsAPI, slotsAPI, adminAPI };
