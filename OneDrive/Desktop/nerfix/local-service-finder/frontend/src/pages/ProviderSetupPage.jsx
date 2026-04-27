import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesAPI } from '../services/api';
import { CheckCircle } from 'lucide-react';

export default function ProviderSetupPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    category_id: '',
    bio: '',
    experience_years: '',
    price_type: 'fixed',
    price_fixed: '',
    price_min: '',
    price_max: '',
    city: '',
    address: '',
  });

  useEffect(() => {
    servicesAPI.getCategories()
      .then(res => setCategories(res.data.categories))
      .catch(() => {});
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category_id) { setError('Please select a category'); return; }
    if (!form.bio.trim()) { setError('Please add a bio'); return; }

    setLoading(true);
    setError('');
    try {
      await servicesAPI.createProviderProfile({
        ...form,
        category_id: parseInt(form.category_id),
        experience_years: parseInt(form.experience_years) || 0,
        price_fixed: form.price_type === 'fixed' ? parseFloat(form.price_fixed) || null : null,
        price_min: form.price_type !== 'fixed' ? parseFloat(form.price_min) || null : null,
        price_max: form.price_type !== 'fixed' ? parseFloat(form.price_max) || null : null,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Profile Submitted!</h2>
        <p className="text-gray-500 mb-6">
          Your provider profile is under review. An admin will verify it shortly. You'll appear in listings once approved.
        </p>
        <button onClick={() => navigate('/provider-dashboard')} className="btn-primary">
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Complete Your Provider Profile</h1>
        <p className="text-gray-500 mt-1">Fill in your details to get verified and start receiving bookings.</p>
      </div>

      <div className="card p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Category *</label>
            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              required
              className="input-field"
            >
              <option value="">Select a category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Professional Bio *</label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={4}
              required
              className="input-field resize-none"
              placeholder="Describe your experience, skills, and what makes you stand out..."
            />
          </div>

          {/* Experience */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
              <input
                type="number"
                name="experience_years"
                value={form.experience_years}
                onChange={handleChange}
                min="0"
                max="50"
                className="input-field"
                placeholder="e.g. 5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="New York"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Area / Address</label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g. Manhattan, Brooklyn, Queens"
            />
          </div>

          {/* Pricing */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pricing Model *</label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { value: 'fixed', label: 'Fixed Price' },
                { value: 'range', label: 'Price Range' },
                { value: 'hourly', label: 'Hourly Rate' },
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, price_type: opt.value })}
                  className={`py-2 px-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                    form.price_type === opt.value
                      ? 'border-blue-600 bg-blue-50 text-blue-600'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {form.price_type === 'fixed' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                <input
                  type="number"
                  name="price_fixed"
                  value={form.price_fixed}
                  onChange={handleChange}
                  min="0"
                  className="input-field"
                  placeholder="e.g. 150"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Price ($){form.price_type === 'hourly' ? '/hr' : ''}
                  </label>
                  <input
                    type="number"
                    name="price_min"
                    value={form.price_min}
                    onChange={handleChange}
                    min="0"
                    className="input-field"
                    placeholder="e.g. 80"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Price ($){form.price_type === 'hourly' ? '/hr' : ''}
                  </label>
                  <input
                    type="number"
                    name="price_max"
                    value={form.price_max}
                    onChange={handleChange}
                    min="0"
                    className="input-field"
                    placeholder="e.g. 200"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
            After submitting, your profile will be reviewed by our admin team. This usually takes 24–48 hours.
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Submitting...' : 'Submit Profile for Review'}
          </button>
        </form>
      </div>
    </div>
  );
}
