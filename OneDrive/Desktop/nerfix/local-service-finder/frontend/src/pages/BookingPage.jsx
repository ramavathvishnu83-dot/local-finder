import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar, Clock, MapPin, CheckCircle } from 'lucide-react';
import { servicesAPI, bookingsAPI } from '../services/api';

export default function BookingPage() {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const [providerData, setProviderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ description: '', address: '', scheduled_date: '', scheduled_time: '', slot_id: null });

  useEffect(() => {
    servicesAPI.getProviderById(providerId)
      .then(res => setProviderData(res.data))
      .catch(() => navigate('/services'))
      .finally(() => setLoading(false));
  }, [providerId, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSlotSelect = (slot) => {
    setForm(f => ({
      ...f,
      slot_id: f.slot_id === slot.id ? null : slot.id,
      scheduled_date: slot.slot_date.split('T')[0],
      scheduled_time: slot.start_time,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.scheduled_date) { setError('Please select a date'); return; }
    setSubmitting(true);
    setError('');
    try {
      await bookingsAPI.create({
        provider_id: parseInt(providerId),
        slot_id: form.slot_id,
        description: form.description,
        address: form.address,
        scheduled_date: form.scheduled_date,
        scheduled_time: form.scheduled_time || null,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-[#2d2d2d] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (success) return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <div className="w-16 h-16 bg-[#f0f0f0] rounded-full flex items-center justify-center mx-auto mb-5">
        <CheckCircle className="w-8 h-8 text-[#2d2d2d]" />
      </div>
      <h2 className="text-2xl font-bold text-[#1a1a1a] mb-2">Booking Confirmed!</h2>
      <p className="text-sm text-[#888] mb-8 leading-relaxed">
        Your booking request has been sent. The provider will confirm shortly.
      </p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => navigate('/my-bookings')} className="btn-primary">View My Bookings</button>
        <button onClick={() => navigate('/services')} className="btn-secondary">Browse More</button>
      </div>
    </div>
  );

  const { provider, timeSlots } = providerData;
  const slotsByDate = timeSlots.reduce((acc, slot) => {
    const date = slot.slot_date.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  const formatPrice = () => {
    if (provider.price_type === 'fixed') return `$${provider.price_fixed}`;
    if (provider.price_type === 'hourly') return `$${provider.price_min}–$${provider.price_max}/hr`;
    if (provider.price_type === 'range') return `$${provider.price_min}–$${provider.price_max}`;
    return 'TBD';
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0]">
      <div className="bg-white border-b border-[#e8e8e8] px-6 py-4">
        <div className="max-w-2xl mx-auto">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-xs font-semibold text-[#888] hover:text-[#2d2d2d] uppercase tracking-wider transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <p className="section-label mb-2">New Booking</p>
        <h1 className="text-2xl font-bold text-[#1a1a1a] mb-6">Book a Service</h1>

        {/* Provider summary */}
        <div className="card p-4 mb-6 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#2d2d2d] flex items-center justify-center text-white font-bold">
            {provider.name?.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-[#1a1a1a] text-sm">{provider.name}</p>
            <p className="text-xs text-[#aaa]">{provider.category_name} · {formatPrice()}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Time slots */}
          {Object.keys(slotsByDate).length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-[#888]" /> Select a Time Slot
              </h3>
              <div className="space-y-4">
                {Object.entries(slotsByDate).map(([date, slots]) => (
                  <div key={date}>
                    <p className="text-[10px] font-semibold text-[#bbb] uppercase tracking-wider mb-2">
                      {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {slots.map((slot) => (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => handleSlotSelect(slot)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all duration-200 ${
                            form.slot_id === slot.id
                              ? 'bg-[#2d2d2d] text-white border-[#2d2d2d]'
                              : 'bg-white text-[#555] border-[#e0e0e0] hover:border-[#2d2d2d]'
                          }`}
                        >
                          {slot.start_time.slice(0, 5)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Manual date/time */}
          <div className="card p-5">
            <h3 className="font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-[#888]" />
              {Object.keys(slotsByDate).length > 0 ? 'Or Custom Date & Time' : 'Preferred Date & Time'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-2">Date *</label>
                <input type="date" name="scheduled_date" value={form.scheduled_date} onChange={handleChange} min={new Date().toISOString().split('T')[0]} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-2">Time</label>
                <input type="time" name="scheduled_time" value={form.scheduled_time} onChange={handleChange} className="input-field" />
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="card p-5">
            <h3 className="font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4 text-[#888]" /> Service Details
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-2">Service Address *</label>
                <input type="text" name="address" value={form.address} onChange={handleChange} required className="input-field" placeholder="123 Main St, New York, NY" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-2">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input-field resize-none" placeholder="Describe what needs to be done..." />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-[#f5f5f5] border border-[#e0e0e0] text-[#555] px-4 py-3 rounded-xl text-sm">
              ⚠ {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
