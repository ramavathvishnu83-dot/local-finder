import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wrench, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'provider') navigate('/provider-dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 hero-gradient flex-col justify-between p-12">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-xl">ServiceFinder</span>
        </Link>
        <div>
          <h2 className="text-4xl font-black text-white leading-tight mb-4">
            Your trusted platform for local services
          </h2>
          <p className="text-indigo-200 text-lg leading-relaxed">
            Connect with verified professionals, book instantly, and get the job done right.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {[['500+', 'Verified Providers'], ['10K+', 'Happy Customers'], ['4.9★', 'Avg Rating'], ['24/7', 'Support']].map(([v, l]) => (
              <div key={l} className="bg-white/10 rounded-2xl p-4">
                <p className="text-2xl font-black text-white">{v}</p>
                <p className="text-indigo-200 text-sm">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-indigo-300 text-sm">© 2026 ServiceFinder. All rights reserved.</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-xl">ServiceFinder</span>
          </div>

          <h1 className="text-3xl font-black text-slate-900 mb-1">Welcome back</h1>
          <p className="text-slate-500 mb-8">Sign in to your account to continue</p>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required className="input-field" placeholder="you@example.com" />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} required className="input-field pr-11" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base shadow-indigo">
              {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-600 font-semibold hover:underline">Create one free</Link>
          </p>

          <div className="mt-6 p-4 bg-slate-100 rounded-2xl">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Demo Accounts</p>
            <div className="space-y-1 text-xs text-slate-600">
              <p><span className="font-semibold">Admin:</span> admin@localservice.com / admin123</p>
              <p><span className="font-semibold">User:</span> john@example.com / user123</p>
              <p><span className="font-semibold">Provider:</span> mike@example.com / provider123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
