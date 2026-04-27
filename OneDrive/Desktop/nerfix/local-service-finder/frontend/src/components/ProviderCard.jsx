import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, BadgeCheck, Zap, Droplets, BookOpen, Wind, Hammer, Calendar } from 'lucide-react';

const categoryIcons = { zap: Zap, droplets: Droplets, 'book-open': BookOpen, wind: Wind, hammer: Hammer };
const categoryColors = {
  zap: 'bg-amber-50 text-amber-600',
  droplets: 'bg-blue-50 text-blue-600',
  'book-open': 'bg-violet-50 text-violet-600',
  wind: 'bg-cyan-50 text-cyan-600',
  hammer: 'bg-orange-50 text-orange-600',
};

export default function ProviderCard({ provider }) {
  const {
    id, name, category_name, category_icon,
    experience_years, city, avg_rating, total_reviews,
    price_type, price_fixed, price_min, price_max,
    availability, is_verified
  } = provider;

  const Icon = categoryIcons[category_icon] || Zap;
  const iconColor = categoryColors[category_icon] || 'bg-slate-100 text-slate-600';

  const formatPrice = () => {
    if (price_type === 'fixed') return `$${price_fixed}`;
    if (price_type === 'hourly') return `$${price_min}–$${price_max}/hr`;
    if (price_type === 'range') return `$${price_min}–$${price_max}`;
    return 'Contact';
  };

  return (
    <div className="card group hover:shadow-hover hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Top color bar */}
      <div className="h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <h3 className="font-bold text-slate-900 text-sm truncate">{name}</h3>
              {is_verified && (
                <BadgeCheck className="w-4 h-4 text-indigo-500 flex-shrink-0" title="Verified" />
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${iconColor}`}>
                <Icon className="w-3 h-3" />
                {category_name}
              </span>
            </div>
          </div>
          {availability === 'available' ? (
            <span className="badge-available flex-shrink-0">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Available
            </span>
          ) : (
            <span className="badge-busy flex-shrink-0">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
              Busy
            </span>
          )}
        </div>

        {/* Info row */}
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
          {city && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {city}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" /> {experience_years}y exp
          </span>
        </div>

        {/* Rating + Price */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map(s => (
                <Star key={s} className={`w-3.5 h-3.5 ${s <= Math.round(avg_rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} />
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-700">{parseFloat(avg_rating || 0).toFixed(1)}</span>
            <span className="text-xs text-slate-400">({total_reviews || 0})</span>
          </div>
          <span className="text-sm font-bold text-indigo-600">{formatPrice()}</span>
        </div>

        {/* CTA */}
        <Link
          to={`/provider/${id}`}
          className="btn-primary w-full mt-3 py-2.5 text-xs"
        >
          View Profile & Book
        </Link>
      </div>
    </div>
  );
}
