import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-slate-50">
      <div className="text-center">
        <div className="text-8xl font-black text-slate-100 mb-2">404</div>
        <h1 className="text-2xl font-black text-slate-900 mb-2">Page not found</h1>
        <p className="text-slate-500 mb-8">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary shadow-indigo">
          Go Home <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
