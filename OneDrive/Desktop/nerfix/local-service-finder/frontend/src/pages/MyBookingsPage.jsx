import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Star, ArrowUpRight, Package } from 'lucide-react';
import { bookingsAPI } from '../services/api';
import ReviewModal from '../components/ReviewModal';

const STATUS_BADGE = {
  pending:   'badge-pending',
  confirmed: 'badge-confirmed',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [reviewBooking, setReviewBooking] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingsAPI.getMyBookings(filter ? { status: filter } : {});
      setBookings(res.data.bookings);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try { await bookingsAPI.updateStatus(id, { status: 'cancelled' }); fetchBookings(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to cancel'); }
  };

  const TABS = ['', 'pending', 'confirmed', 'completed', 'cancelled'];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <p className="text-indigo-600 text-sm font-semibold mb-1">Your Activity</p>
          <h1 className="text-3xl font-black text-slate-900">My Bookings</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                filter === s ? 'bg-indigo-600 text-white shadow-indigo' : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
              }`}
            >
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-5">
                <div className="flex gap-4">
                  <div className="w-12 h-12 skeleton rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 skeleton rounded w-1/3" />
                    <div className="h-3 skeleton rounded w-1/2" />
                    <div className="h-3 skeleton rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">No bookings yet</h3>
            <p className="text-slate-500 text-sm mb-6">Book a service to get started</p>
            <Link to="/services" className="btn-primary shadow-indigo">Find a Service</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b.id} className="card p-5 hover:shadow-hover transition-all duration-300">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
                      {b.provider_name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{b.provider_name}</p>
                      <p className="text-sm text-slate-500">{b.category_name}</p>
                    </div>
                  </div>
                  <span className={STATUS_BADGE[b.status] || 'badge-pending'}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                    {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-slate-600 mb-4 bg-slate-50 rounded-xl p-3">
                  {b.scheduled_date && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-400" />
                      <span>{new Date(b.scheduled_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  )}
                  {b.scheduled_time && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      <span>{b.scheduled_time.slice(0, 5)}</span>
                    </div>
                  )}
                  {b.total_price && (
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-400 font-bold">$</span>
                      <span className="font-bold text-slate-900">{b.total_price}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  {b.status === 'pending' && (
                    <button onClick={() => handleCancel(b.id)} className="btn-danger py-1.5 px-3 text-xs">Cancel</button>
                  )}
                  {b.status === 'completed' && !b.review_id && (
                    <button onClick={() => setReviewBooking(b)} className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3 py-1.5 rounded-xl transition-all">
                      <Star className="w-3.5 h-3.5" /> Leave Review
                    </button>
                  )}
                  {b.status === 'completed' && b.review_id && (
                    <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" /> Reviewed
                    </span>
                  )}
                  <Link to={`/provider/${b.provider_id}`} className="ml-auto flex items-center gap-1 text-xs text-indigo-600 font-semibold hover:underline">
                    View Provider <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reviewBooking && (
        <ReviewModal booking={reviewBooking} onClose={() => setReviewBooking(null)} onSuccess={fetchBookings} />
      )}
    </div>
  );
}
