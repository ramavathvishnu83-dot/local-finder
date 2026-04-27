import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star, MapPin, Clock, BadgeCheck, Phone, Zap, Droplets,
  BookOpen, Wind, Hammer, ChevronLeft, Calendar, ArrowRight
} from 'lucide-react';
import { servicesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';

const categoryIcons = { zap: Zap, droplets: Droplets, 'book-open': BookOpen, wind: Wind, hammer: Hammer };

const formatPrice = (p) => {
  if (p.price_type === 'fixed') return `$${p.price_fixed}`;
  if (p.price_type === 'hourly') return `$${p.price_min}–$${p.price_max}/hr`;
  if (p.price_type === 'range') return `$${p.price_min}–$${p.price_max}`;
  return 'Contact for price';
};

export default function ProviderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    servicesAPI.getProviderById(id)
      .then(res => setData(res.data))
      .catch(() => setError('Provider not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-[#2d2d2d] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !data) return (
    <div className="text-center py-20">
      <p className="text-[#888]">{error || 'Provider not found'}</p>
      <Link to="/services" className="btn-primary mt-6 inline-block">Browse Services</Link>
    </div>
  );

  const { provider, reviews, timeSlots } = data;
  const Icon = categoryIcons[provider.category_icon] || Zap;

  const slotsByDate = timeSlots.reduce((acc, slot) => {
    const date = slot.slot_date.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#f0f0f0]">
      {/* Back bar */}
      <div className="bg-white border-b border-[#e8e8e8] px-6 py-4">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#888] hover:text-[#2d2d2d] uppercase tracking-wider transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-6">

          {/* ── Left: Profile ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Profile card */}
            <div className="card p-7">
              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-2xl bg-[#2d2d2d] flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                  {provider.name?.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h1 className="text-xl font-bold text-[#1a1a1a]">{provider.name}</h1>
                    {provider.is_verified && (
                      <span className="flex items-center gap-1 text-[10px] bg-[#f0f0f0] text-[#555] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                        <BadgeCheck className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-[#888] mb-1">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{provider.category_name}</span>
                    <span className="text-[#ddd]">·</span>
                    <span>{provider.experience_years} yrs exp</span>
                  </div>
                  {provider.city && (
                    <div className="flex items-center gap-1 text-xs text-[#bbb]">
                      <MapPin className="w-3 h-3" />
                      <span>{provider.city}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-3">
                    <StarRating rating={Math.round(provider.avg_rating)} readonly size="sm" />
                    <span className="text-sm font-semibold text-[#2d2d2d]">
                      {parseFloat(provider.avg_rating || 0).toFixed(1)}
                    </span>
                    <span className="text-xs text-[#bbb]">({provider.total_reviews} reviews)</span>
                  </div>
                </div>
              </div>

              {provider.bio && (
                <p className="text-sm text-[#666] mt-5 leading-relaxed border-t border-[#f5f5f5] pt-5">
                  {provider.bio}
                </p>
              )}

              <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-[#f5f5f5]">
                {[
                  { label: 'Price', value: formatPrice(provider) },
                  { label: 'Status', value: provider.availability === 'available' ? 'Available' : 'Busy',
                    cls: provider.availability === 'available' ? 'text-[#2d2d2d]' : 'text-[#aaa]' },
                  { label: 'Jobs Done', value: provider.total_bookings || 0 },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-[10px] text-[#bbb] uppercase tracking-widest mb-1">{s.label}</p>
                    <p className={`font-semibold text-sm ${s.cls || 'text-[#2d2d2d]'}`}>{s.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div className="card p-6">
              <h2 className="font-semibold text-[#1a1a1a] mb-5">Customer Reviews</h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-[#bbb]">No reviews yet</p>
              ) : (
                <div className="space-y-5">
                  {reviews.map((r) => (
                    <div key={r.id} className="border-b border-[#f5f5f5] last:border-0 pb-5 last:pb-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-[#f0f0f0] flex items-center justify-center text-xs font-semibold text-[#555]">
                          {r.user_name?.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-[#2d2d2d]">{r.user_name}</p>
                          <p className="text-xs text-[#bbb]">{new Date(r.created_at).toLocaleDateString()}</p>
                        </div>
                        <StarRating rating={r.rating} readonly size="sm" />
                      </div>
                      {r.comment && <p className="text-sm text-[#666] leading-relaxed">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Right: Booking sidebar ── */}
          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="font-semibold text-[#1a1a1a] mb-4">Book This Provider</h3>
              {user?.role === 'user' ? (
                <Link to={`/book/${provider.id}`} className="btn-primary w-full text-center block py-3">
                  Book Now
                </Link>
              ) : user ? (
                <p className="text-xs text-[#bbb] text-center">Only customers can book services</p>
              ) : (
                <div className="space-y-2">
                  <Link to="/login" className="btn-primary w-full text-center block py-3">Login to Book</Link>
                  <Link to="/register" className="btn-secondary w-full text-center block py-2.5 text-sm">Create Account</Link>
                </div>
              )}
              {provider.phone && (
                <a
                  href={`tel:${provider.phone}`}
                  className="flex items-center justify-center gap-2 mt-4 text-xs text-[#888] hover:text-[#2d2d2d] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" /> {provider.phone}
                </a>
              )}
            </div>

            {Object.keys(slotsByDate).length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#888]" /> Available Slots
                </h3>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {Object.entries(slotsByDate).slice(0, 3).map(([date, slots]) => (
                    <div key={date}>
                      <p className="text-[10px] font-semibold text-[#bbb] uppercase tracking-wider mb-2">
                        {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {slots.map((slot) => (
                          <span key={slot.id} className="text-xs bg-[#f5f5f5] text-[#555] border border-[#e8e8e8] px-2.5 py-1 rounded-lg font-medium">
                            {slot.start_time.slice(0, 5)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
