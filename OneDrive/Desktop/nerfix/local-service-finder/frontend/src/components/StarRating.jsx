import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating, onRate, size = 'md', readonly = false }) {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5', lg: 'w-6 h-6' };
  const cls = sizes[size] || sizes.md;
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map((star) => (
        <button key={star} type="button" disabled={readonly}
          onClick={() => !readonly && onRate && onRate(star)}
          className={readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition-transform'}
        >
          <Star className={`${cls} transition-colors ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} />
        </button>
      ))}
    </div>
  );
}
