import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Zap, Droplets, BookOpen, Wind, Hammer,
  Star, Shield, Clock, ArrowRight, BadgeCheck, ChevronRight,
  Users, TrendingUp, Award
} from 'lucide-react';
import { servicesAPI } from '../services/api';

const categoryConfig = {
  zap:        { icon: Zap,      color: 'bg-amber-50 text-amber-600',   border: 'border-amber-100' },
  droplets:   { icon: Droplets, color: 'bg-blue-50 text-blue-600',     border: 'border-blue-100' },
  'book-open':{ icon: BookOpen, color: 'bg-violet-50 text-violet-600', border: 'border-violet-100' },
  wind:       { icon: Wind,     color: 'bg-cyan-50 text-cyan-600',     border: 'border-cyan-100' },
  hammer:     { icon: Hammer,   color: 'bg-orange-50 text-orange-600', border: 'border-orange-100' },
};

const STATS = [
  { icon: Users,     value: '10,000+', label: 'Happy Customers' },
  { icon: BadgeCheck,value: '500+',    label: 'Verified Providers' },
  { icon: Star,      value: '4.9/5',   label: 'Average Rating' },
  { icon: Award,     value: '50+',     label: 'Cities Covered' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    servicesAPI.getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/services?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Hero ── */}
      <section className="hero-gradient relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/3 rounded-full" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white/90 text-xs font-semibold px-4 py-2 rounded-full mb-6 border border-white/20">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            500+ Verified Professionals Ready
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-5">
            Find Trusted Local<br />
            <span className="text-indigo-200">Services Instantly</span>
          </h1>
          <p className="text-indigo-100 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Book verified electricians, plumbers, tutors, AC technicians & carpenters.
            Transparent pricing, real reviews, instant booking.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex gap-2 bg-white rounded-2xl p-2 shadow-lg">
              <div className="flex-1 flex items-center gap-3 px-3">
                <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="What service do you need?"
                  className="flex-1 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none bg-transparent"
                />
              </div>
              <button type="submit" className="btn-primary px-6 py-2.5 rounded-xl shadow-indigo">
                Search <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Quick links */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
            <span className="text-indigo-200 text-xs">Popular:</span>
            {['Electrician', 'Plumber', 'AC Repair', 'Tutor'].map(s => (
              <button
                key={s}
                onClick={() => navigate(`/services/${s.toLowerCase().replace(' ', '-')}`)}
                className="text-xs bg-white/15 hover:bg-white/25 text-white px-3 py-1.5 rounded-full border border-white/20 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <s.icon className="w-5 h-5 text-indigo-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-indigo-600 text-sm font-semibold mb-1">Browse Services</p>
            <h2 className="section-title">What do you need help with?</h2>
          </div>
          <button onClick={() => navigate('/services')} className="hidden sm:flex items-center gap-1 text-sm text-indigo-600 font-semibold hover:gap-2 transition-all">
            View all <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const cfg = categoryConfig[cat.icon] || categoryConfig.zap;
            const Icon = cfg.icon;
            return (
              <button
                key={cat.id}
                onClick={() => navigate(`/services/${cat.slug}`)}
                className={`card-hover p-5 flex flex-col items-center gap-3 border ${cfg.border} group`}
              >
                <div className={`w-14 h-14 rounded-2xl ${cfg.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-slate-800 text-sm">{cat.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{cat.provider_count} providers</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Why Us ── */}
      <section className="bg-white py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-indigo-600 text-sm font-semibold mb-1">Why ServiceFinder</p>
            <h2 className="section-title">The smarter way to hire</h2>
            <p className="section-subtitle">We make finding reliable professionals simple, safe, and transparent.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                color: 'bg-indigo-50 text-indigo-600',
                title: 'Verified Professionals',
                desc: 'Every provider is background-checked and manually approved by our team before going live.',
              },
              {
                icon: Star,
                color: 'bg-amber-50 text-amber-600',
                title: 'Genuine Reviews Only',
                desc: 'Reviews are locked to completed bookings — no fake ratings, no paid promotions.',
              },
              {
                icon: Clock,
                color: 'bg-emerald-50 text-emerald-600',
                title: 'Instant Booking',
                desc: 'See real-time availability and book a time slot in under 60 seconds.',
              },
            ].map((f) => (
              <div key={f.title} className="card p-6 hover:shadow-hover transition-all duration-300">
                <div className={`w-12 h-12 rounded-2xl ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="hero-gradient rounded-3xl p-10 md:p-14 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-black text-white mb-3">
                Are you a service professional?
              </h2>
              <p className="text-indigo-200 mb-8 text-lg">
                Join 500+ verified providers and grow your business.
              </p>
              <button
                onClick={() => navigate('/register')}
                className="bg-white text-indigo-600 font-bold px-8 py-3.5 rounded-xl hover:bg-indigo-50 transition-all shadow-lg inline-flex items-center gap-2"
              >
                Get Started Free <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
