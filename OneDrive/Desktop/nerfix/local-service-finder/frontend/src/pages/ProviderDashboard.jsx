import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { servicesAPI, bookingsAPI, slotsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  BadgeCheck, Clock, Star, Calendar, AlertCircle,
  CheckCircle, XCircle, Plus, Trash2
} from 'lucide-react';

const statusColors = {
  pending:   'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-gray-100 text-gray-600',
};

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookingFilter, setBookingFilter] = useState('');

  // Slots
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [newSlot, setNewSlot] = useState({ slot_date: '', start_time: '09:00', end_time: '10:00' });
  const [slotMsg, setSlotMsg] = useState('');

  // Profile edit
  const [editMode, setEditMode] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    servicesAPI.getMyProfile()
      .then(res => {
        setProfile(res.data.provider);
        setProfileForm(res.data.provider);
      })
      .catch(() => setProfile(null))
      .finally(() => setProfileLoading(false));
  }, []);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = bookingFilter ? { status: bookingFilter } : {};
      const res = await bookingsAPI.getProviderBookings(params);
      setBookings(res.data.bookings);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [bookingFilter]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const fetchSlots = useCallback(async () => {
    setSlotsLoading(true);
    try {
      const res = await slotsAPI.getMySlots();
      setSlots(res.data.slots);
    } catch (err) { console.error(err); }
    finally { setSlotsLoading(false); }
  }, []);

  useEffect(() => {
    if (activeTab === 'slots') fetchSlots();
  }, [activeTab, fetchSlots]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await bookingsAPI.updateStatus(id, { status });
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSlotMsg('');
    try {
      await slotsAPI.addSlot(newSlot);
      setNewSlot({ slot_date: '', start_time: '09:00', end_time: '10:00' });
      setSlotMsg('✓ Slot added!');
      fetchSlots();
      setTimeout(() => setSlotMsg(''), 3000);
    } catch (err) {
      setSlotMsg(err.response?.data?.message || 'Failed to add slot');
    }
  };

  const handleDeleteSlot = async (id) => {
    try {
      await slotsAPI.deleteSlot(id);
      fetchSlots();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete slot');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await servicesAPI.updateProviderProfile(profileForm);
      setProfile(res.data.provider);
      setEditMode(false);
      setSaveMsg('Profile updated!');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      setSaveMsg(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  // Group slots by date
  const slotsByDate = slots.reduce((acc, slot) => {
    const date = slot.slot_date.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Provider Dashboard</h1>
      <p className="text-gray-500 mb-6">Welcome back, {user?.name}</p>

      {/* Stats */}
      {profile && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Status', value: profile.is_verified ? 'Verified' : 'Pending', icon: BadgeCheck, color: profile.is_verified ? 'text-blue-600' : 'text-yellow-600' },
            { label: 'Availability', value: profile.availability, icon: Clock, color: 'text-green-600' },
            { label: 'Avg Rating', value: parseFloat(profile.avg_rating || 0).toFixed(1), icon: Star, color: 'text-yellow-500' },
            { label: 'Total Bookings', value: profile.total_bookings || 0, icon: Calendar, color: 'text-purple-600' },
          ].map((s) => (
            <div key={s.label} className="card p-4">
              <div className="flex items-center gap-2 mb-1">
                <s.icon className={`w-4 h-4 ${s.color}`} />
                <span className="text-xs text-gray-500">{s.label}</span>
              </div>
              <p className={`font-bold text-lg capitalize ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {!profile && !profileLoading && (
        <div className="card p-6 mb-6 border-yellow-200 bg-yellow-50">
          <div className="flex items-center gap-3 text-yellow-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-medium">No provider profile found.</p>
              <Link to="/provider-setup" className="text-sm underline">Complete your profile setup →</Link>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b overflow-x-auto">
        {['bookings', 'slots', 'profile'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize whitespace-nowrap ${
              activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Bookings Tab ── */}
      {activeTab === 'bookings' && (
        <div>
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => setBookingFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  bookingFilter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600'
                }`}
              >
                {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="card p-4 animate-pulse h-24" />)}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Calendar className="w-10 h-10 mx-auto mb-2" />
              <p>No bookings found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{b.user_name}</p>
                      <p className="text-sm text-gray-500">{b.user_phone} • {b.user_email}</p>
                      {b.scheduled_date && (
                        <p className="text-sm text-gray-600 mt-1">
                          📅 {new Date(b.scheduled_date).toLocaleDateString()} {b.scheduled_time && `at ${b.scheduled_time.slice(0, 5)}`}
                        </p>
                      )}
                      {b.address && <p className="text-sm text-gray-500">📍 {b.address}</p>}
                      {b.description && <p className="text-sm text-gray-500 mt-1 italic">"{b.description}"</p>}
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${statusColors[b.status]}`}>
                      {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                    </span>
                  </div>
                  {b.status === 'pending' && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleStatusUpdate(b.id, 'confirmed')}
                        className="flex items-center gap-1 text-sm text-green-600 border border-green-200 hover:bg-green-50 px-3 py-1.5 rounded-lg"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Confirm
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(b.id, 'cancelled')}
                        className="flex items-center gap-1 text-sm text-red-600 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Decline
                      </button>
                    </div>
                  )}
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusUpdate(b.id, 'completed')}
                      className="flex items-center gap-1 text-sm text-blue-600 border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded-lg mt-3"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Mark Completed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Slots Tab ── */}
      {activeTab === 'slots' && (
        <div className="space-y-6">
          {/* Add slot form */}
          <div className="card p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" /> Add Availability Slot
            </h3>
            <form onSubmit={handleAddSlot} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                <input
                  type="date"
                  value={newSlot.slot_date}
                  onChange={(e) => setNewSlot({ ...newSlot, slot_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Start Time</label>
                <input
                  type="time"
                  value={newSlot.start_time}
                  onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                  required
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">End Time</label>
                <input
                  type="time"
                  value={newSlot.end_time}
                  onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                  required
                  className="input-field text-sm"
                />
              </div>
              <button type="submit" className="btn-primary text-sm py-2">
                Add Slot
              </button>
            </form>
            {slotMsg && (
              <p className={`text-sm mt-2 ${slotMsg.startsWith('✓') ? 'text-green-600' : 'text-red-600'}`}>
                {slotMsg}
              </p>
            )}
          </div>

          {/* Slot list */}
          <div className="card p-5">
            <h3 className="font-semibold mb-4">Upcoming Slots</h3>
            {slotsLoading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />)}
              </div>
            ) : Object.keys(slotsByDate).length === 0 ? (
              <p className="text-gray-400 text-sm">No upcoming slots. Add some above.</p>
            ) : (
              <div className="space-y-4">
                {Object.entries(slotsByDate).map(([date, daySlots]) => (
                  <div key={date}>
                    <p className="text-sm font-medium text-gray-600 mb-2">
                      {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {daySlots.map((slot) => (
                        <div
                          key={slot.id}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm border ${
                            slot.is_booked
                              ? 'bg-red-50 border-red-200 text-red-600'
                              : 'bg-green-50 border-green-200 text-green-700'
                          }`}
                        >
                          <span>{slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}</span>
                          {slot.is_booked ? (
                            <span className="text-xs">(booked)</span>
                          ) : (
                            <button
                              onClick={() => handleDeleteSlot(slot.id)}
                              className="text-red-400 hover:text-red-600 ml-1"
                              title="Delete slot"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Profile Tab ── */}
      {activeTab === 'profile' && (
        <div className="card p-6">
          {saveMsg && (
            <div className={`mb-4 px-4 py-2 rounded-lg text-sm ${saveMsg.includes('!') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {saveMsg}
            </div>
          )}
          {profile ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                <textarea
                  value={profileForm.bio || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  rows={3}
                  className="input-field resize-none"
                  disabled={!editMode}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
                  <input
                    type="number"
                    value={profileForm.experience_years || 0}
                    onChange={(e) => setProfileForm({ ...profileForm, experience_years: e.target.value })}
                    className="input-field"
                    disabled={!editMode}
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                  <select
                    value={profileForm.availability || 'available'}
                    onChange={(e) => setProfileForm({ ...profileForm, availability: e.target.value })}
                    className="input-field"
                    disabled={!editMode}
                  >
                    <option value="available">Available</option>
                    <option value="busy">Busy</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price Type</label>
                  <select
                    value={profileForm.price_type || 'fixed'}
                    onChange={(e) => setProfileForm({ ...profileForm, price_type: e.target.value })}
                    className="input-field"
                    disabled={!editMode}
                  >
                    <option value="fixed">Fixed</option>
                    <option value="range">Range</option>
                    <option value="hourly">Hourly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {profileForm.price_type === 'fixed' ? 'Price ($)' : 'Min Price ($)'}
                  </label>
                  <input
                    type="number"
                    value={profileForm.price_type === 'fixed' ? (profileForm.price_fixed || '') : (profileForm.price_min || '')}
                    onChange={(e) => setProfileForm({
                      ...profileForm,
                      [profileForm.price_type === 'fixed' ? 'price_fixed' : 'price_min']: e.target.value
                    })}
                    className="input-field"
                    disabled={!editMode}
                    min="0"
                  />
                </div>
                {profileForm.price_type !== 'fixed' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Price ($)</label>
                    <input
                      type="number"
                      value={profileForm.price_max || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, price_max: e.target.value })}
                      className="input-field"
                      disabled={!editMode}
                      min="0"
                    />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={profileForm.city || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="input-field"
                    disabled={!editMode}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={profileForm.address || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="input-field"
                    disabled={!editMode}
                  />
                </div>
              </div>
              <div className="flex gap-3">
                {editMode ? (
                  <>
                    <button type="submit" disabled={saving} className="btn-primary">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" onClick={() => { setEditMode(false); setProfileForm(profile); }} className="btn-secondary">
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setEditMode(true)} className="btn-primary">
                    Edit Profile
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No provider profile found.</p>
              <Link to="/provider-setup" className="btn-primary">Set Up Profile</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
