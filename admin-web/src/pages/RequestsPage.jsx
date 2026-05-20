import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/adminService';

const statusColor = { PENDING: 'badge-amber', ACCEPTED: 'badge-blue', IN_PROGRESS: 'badge-cyan', COMPLETED: 'badge-green' };
const FILTERS = ['All', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED'];

const getTimeAgo = (ts) => {
  if (!ts) return '';
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export default function RequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const unsub = adminService.subscribeToAllRequests(data => { setRequests(data); setLoading(false); });
    return unsub;
  }, []);

  const filtered = requests.filter(r => {
    if (filter !== 'All' && r.status !== filter) return false;
    const q = search.toLowerCase();
    if (!q) return true;
    return (r.title || '').toLowerCase().includes(q) ||
      (r.category || '').toLowerCase().includes(q) ||
      (r.seekerName || '').toLowerCase().includes(q) ||
      (r.id || '').toLowerCase().includes(q);
  });

  const handleStatusChange = async (id, curStatus) => {
    const next = { PENDING: 'ACCEPTED', ACCEPTED: 'IN_PROGRESS', IN_PROGRESS: 'COMPLETED' }[curStatus];
    if (!next) return;
    if (window.confirm(`Change status to ${next}?`)) {
      await adminService.updateRequestStatus(id, next).catch(console.error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this request? This cannot be undone.')) {
      await adminService.deleteRequest(id).catch(console.error);
    }
  };

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Manage Requests</span>
        <span className="topbar-badge">{filtered.length}</span>
      </div>
      <div className="page-content">
        <div className="flex gap-12 mb-16" style={{ flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
            <span>🔍</span>
            <input placeholder="Search by title, category, seeker…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="chips">
          {FILTERS.map(f => (
            <div key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'All' ? 'All Requests' : f}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Seeker</th>
                    <th>Helper</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>No requests found.</td></tr>
                  ) : filtered.map(r => (
                    <tr key={r.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.title || r.category || 'Help Request'}</div>
                        <div className="fs-12 text-dim">{r.id?.slice(0, 8)}</div>
                      </td>
                      <td className="fs-13">{r.seekerName || '—'}</td>
                      <td className="fs-13">{r.helperName || <span className="text-dim">Unassigned</span>}</td>
                      <td><span className={`badge ${statusColor[r.status] || 'badge-gray'}`}>{r.status}</span></td>
                      <td className="fs-12 text-dim">{getTimeAgo(r.createdAt)}</td>
                      <td>
                        <div className="flex gap-8">
                          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/requests/${r.id}`)}>View</button>
                          {r.status !== 'COMPLETED' && (
                            <button className="btn btn-sm" style={{ background: 'var(--cyan-dim)', color: 'var(--cyan)' }}
                              onClick={() => handleStatusChange(r.id, r.status)}>
                              {r.status === 'PENDING' ? 'Accept' : r.status === 'ACCEPTED' ? 'Start' : 'Complete'}
                            </button>
                          )}
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
