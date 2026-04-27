import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Zap, Droplets, BookOpen, Wind, Hammer } from 'lucide-react';
import { servicesAPI } from '../services/api';
import ProviderCard from '../components/ProviderCard';

const CATEGORIES = [
  { slug: '', label: 'All Services', icon: null },
  { slug: 'electrician', label: 'Electrician', icon: Zap },
  { slug: 'plumber', label: 'Plumber', icon: Droplets },
  { slug: 'tutor', label: 'Tutor', icon: BookOpen },
  { slug: 'ac-repair', label: 'AC Repair', icon: Wind },
  { slug: 'carpenter', label: 'Carpenter', icon: Hammer },
];

export default function ServicesPage() {
  const { category: categoryParam } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: categoryParam || '',
    availability: '', minRating: '', maxPrice: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.availability) params.availability = filters.availability;
      if (filters.minRating) params.minRating = filters.minRating;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      const res = await servicesAPI.getProviders(params);
      setProviders(res.data.providers);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { fetchProviders(); }, [fetchProviders]);
  useEffect(() => { setFilters(f => ({ ...f, category: categoryParam || '' })); setPage(1); }, [categoryParam]);

  const handleFilterChange = (key, value) => { setFilters(f => ({ ...f, [key]: value })); setPage(1); };
  const handleCategoryClick = (slug) => {
    navigate(slug ? `/services/${slug}` : '/services');
    handleFilterChange('category', slug);
  };
  const clearFilters = () => { setFilters({ search: '', category: '', availability: '', minRating: '', maxPrice: '' }); navigate('/services'); setPage(1); };
  const activeFilterCount = [filters.availability, filters.minRating, filters.maxPrice].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <p className="text-indigo-600 text-sm font-semibold mb-1">Browse</p>
          <h1 className="text-3xl font-black text-slate-900">Find Service Providers</h1>
          <p className="text-slate-500 mt-1">Verified professionals ready to help</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Search + filter */}
        <div className="flex gap-3 mb-5">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search providers, services..."
              className="input-field pl-11"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
              showFilters || activeFilterCount > 0
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-white text-indigo-600 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
          {(activeFilterCount > 0 || filters.search) && (
            <button onClick={clearFilters} className="btn-secondary px-3 py-2.5">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="card p-5 mb-5 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up">
            <div>
              <label className="label">Availability</label>
              <select value={filters.availability} onChange={(e) => handleFilterChange('availability', e.target.value)} className="input-field">
                <option value="">Any</option>
                <option value="available">Available Now</option>
                <option value="busy">Busy</option>
              </select>
            </div>
            <div>
              <label className="label">Min Rating</label>
              <select value={filters.minRating} onChange={(e) => handleFilterChange('minRating', e.target.value)} className="input-field">
                <option value="">Any</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
              </select>
            </div>
            <div>
              <label className="label">Max Price ($)</label>
              <input type="number" value={filters.maxPrice} onChange={(e) => handleFilterChange('maxPrice', e.target.value)} placeholder="e.g. 200" className="input-field" min="0" />
            </div>
          </div>
        )}

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => handleCategoryClick(cat.slug)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                filters.category === cat.slug
                  ? 'bg-indigo-600 text-white shadow-indigo'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              {cat.icon && <cat.icon className="w-3.5 h-3.5" />}
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card p-5">
                <div className="h-1 skeleton mb-4 rounded" />
                <div className="flex gap-3 mb-4">
                  <div className="w-12 h-12 skeleton rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 skeleton rounded" />
                    <div className="h-3 skeleton rounded w-2/3" />
                  </div>
                </div>
                <div className="h-3 skeleton rounded mb-2" />
                <div className="h-8 skeleton rounded-xl mt-4" />
              </div>
            ))}
          </div>
        ) : providers.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">No providers found</h3>
            <p className="text-slate-500 text-sm mb-6">Try adjusting your search or filters</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-4 font-medium">
              <span className="text-slate-900 font-bold">{pagination.total}</span> provider{pagination.total !== 1 ? 's' : ''} found
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {providers.map((p) => <ProviderCard key={p.id} provider={p} />)}
            </div>
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-3 py-2 disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-semibold text-slate-700">Page {page} of {pagination.totalPages}</span>
                <button onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} disabled={page === pagination.totalPages} className="btn-secondary px-3 py-2 disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
