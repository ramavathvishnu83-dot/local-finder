import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../services/api';
import { Users, Briefcase, Calendar, Star, CheckCircle, XCircle, BadgeCheck, Trash2, AlertCircle, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('providers');
  const [providers, setProviders] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [providerFilter, setProviderFilter] = useState('');
  const [msg, setMsg] = useState({ text: '', type: 'info' });

  useEffect(() => { adminAPI.getStats().then(r => setStats(r.data.stats)).catch(() => {}); }, []);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try { const r = await adminAPI.getProviders(providerFilter !== '' ? { verified: providerFilter } : {}); setProviders(r.data.providers); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, [providerFilter]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try { const r = await adminAPI.getUsers(); setUsers(r.data.users); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try { const r = await adminAPI.getBookings(); setBookings(r.data.bookings); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (activeTab === 'providers') fetchProviders();
    else if (activeTab === 'users') fetchUsers();
    else if (activeTab === 'bookings') fetchBookings();
  }, [activeTab, fetchProviders, fetchUsers, fetchBookings]);

  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: 'info' }), 3000); };

  const handleVerify = async (id, action) => {
    try {
      await adminAPI.verifyProvider(id, action);
      showMsg(`Provider ${action === 'approve' ? 'approved ✓' : 'rejected'}`);
      fetchProviders();
      adminAPI.getStats().then(r => setStats(r.data.stats)).catch(() => {});
    } catch (err) { showMsg(err.response?.data?.message || 'Action failed', 'error'); }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try { await adminAPI.deleteUser(id); showMsg('User deleted'); fetchUsers(); }
    catch (err) { showMsg(err.response?.data?.message || 'Delete failed', 'error'); }
  };

  const STATUS_BADGE = { pending: 'badge-pending', confirmed: 'badge-confirmed', completed: 'badge-completed', cancelled: 'badge-cancelled' };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <p className="text-indigo-600 text-sm font-semibold mb-1">Control Panel</p>
          <h1 className="text-3xl font-black text-slate-900">Admin Dashboard</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {msg.text && (
          <div className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium animate-fade-up flex items-center gap-2 ${
            msg.type === 'error' ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
          }`}>
            {msg.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
            {msg.text}
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-blue-50 text-blue-600' },
              { label: 'Providers', value: stats.totalProviders, icon: Briefcase, color: 'bg-violet-50 text-violet-600' },
              { label: 'Pending Review', value: stats.pendingVerification, icon: AlertCircle, color: stats.pendingVerification > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400', highlight: stats.pendingVerification > 0 },
              { label: 'Total Bookings', value: stats.totalBookings, icon: Calendar, color: 'bg-emerald-50 text-emerald-600' },
              { label: 'Reviews', value: stats.totalReviews, icon: Star, color: 'bg-amber-50 text-amber-600' },
            ].map((s) => (
              <div key={s.label} className={`card p-5 ${s.highlight ? 'border-amber-200 ring-1 ring-amber-200' : ''}`}>
                <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-black text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-slate-100 p-1 rounded-xl w-fit">
          {['providers', 'users', 'bookings'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Providers */}
        {activeTab === 'providers' && (
          <div>
            <div className="flex gap-2 mb-5">
              {[['', 'All'], ['false', 'Pending'], ['true', 'Verified']].map(([val, label]) => (
                <button key={val} onClick={() => setProviderFilter(val)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    providerFilter === val ? 'bg-indigo-600 text-white shadow-indigo' : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="card p-5 h-20 skeleton" />)}</div>
            ) : (
              <div className="space-y-3">
                {providers.map((p) => (
                  <div key={p.id} className="card p-5 hover:shadow-hover transition-all">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
                          {p.name?.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900">{p.name}</p>
                            {p.is_verified && <BadgeCheck className="w-4 h-4 text-indigo-500" />}
                          </div>
                          <p className="text-sm text-slate-500">{p.email} · {p.category_name}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-slate-400">{p.city}</span>
                            <span className="text-xs text-slate-400">{p.total_bookings || 0} bookings</span>
                            <span className="text-xs text-amber-500 font-semibold">★ {parseFloat(p.avg_rating || 0).toFixed(1)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {!p.is_verified ? (
                          <>
                            <button onClick={() => handleVerify(p.id, 'approve')} className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3 py-2 rounded-xl transition-all">
                              <CheckCircle className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button onClick={() => handleVerify(p.id, 'reject')} className="flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 px-3 py-2 rounded-xl transition-all">
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        ) : (
                          <button onClick={() => handleVerify(p.id, 'reject')} className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 hover:bg-slate-100 px-3 py-2 rounded-xl transition-all">
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {providers.length === 0 && <div className="text-center py-12 text-slate-400">No providers found</div>}
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Name', 'Email', 'Role', 'City', 'Joined', ''].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-400">Loading...</td></tr>
                ) : users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 font-semibold text-slate-900">{u.name}</td>
                    <td className="px-5 py-4 text-slate-500 text-xs">{u.email}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold ${
                        u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' :
                        u.role === 'provider' ? 'bg-violet-100 text-violet-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>{u.role}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-500 text-xs">{u.city || '—'}</td>
                    <td className="px-5 py-4 text-slate-400 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      {u.role !== 'admin' && (
                        <button onClick={() => handleDeleteUser(u.id, u.name)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-100 flex items-center justify-center transition-all group">
                          <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-500 transition-colors" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && users.length === 0 && <div className="text-center py-12 text-slate-400">No users found</div>}
          </div>
        )}

        {/* Bookings */}
        {activeTab === 'bookings' && (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['#', 'Customer', 'Provider', 'Service', 'Date', 'Price', 'Status'].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan={7} className="px-5 py-8 text-center text-slate-400">Loading...</td></tr>
                ) : bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 text-slate-400 text-xs font-mono">#{b.id}</td>
                    <td className="px-5 py-4 font-semibold text-slate-900">{b.user_name}</td>
                    <td className="px-5 py-4 text-slate-600">{b.provider_name}</td>
                    <td className="px-5 py-4 text-slate-500 text-xs">{b.category_name}</td>
                    <td className="px-5 py-4 text-slate-500 text-xs">{b.scheduled_date ? new Date(b.scheduled_date).toLocaleDateString() : '—'}</td>
                    <td className="px-5 py-4 font-semibold text-slate-900">{b.total_price ? `$${b.total_price}` : '—'}</td>
                    <td className="px-5 py-4">
                      <span className={STATUS_BADGE[b.status] || 'badge-pending'}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && bookings.length === 0 && <div className="text-center py-12 text-slate-400">No bookings found</div>}
          </div>
        )}
      </div>
    </div>
  );
}
