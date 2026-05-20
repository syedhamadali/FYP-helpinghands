import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const FILTERS = ['All', 'Active', 'Disabled'];

export default function SeekersPage() {
  const [seekers, setSeekers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const unsub = adminService.subscribeToUsers('seeker', data => { setSeekers(data); setLoading(false); });
    return unsub;
  }, []);

  const filtered = seekers.filter(u => {
    if (filter === 'Active' && u.disabled) return false;
    if (filter === 'Disabled' && !u.disabled) return false;
    const q = search.toLowerCase();
    if (!q) return true;
    return (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  const handleToggle = async (u) => {
    const action = u.disabled ? 'enable' : 'disable';
    if (window.confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} ${u.name || 'this user'}?`)) {
      u.disabled ? await adminService.enableUser(u.id) : await adminService.disableUser(u.id);
    }
  };

  const handleDelete = async (u) => {
    if (window.confirm(`Permanently delete data for ${u.name || 'this user'}? Cannot be undone.`)) {
      await adminService.deleteUserData(u.id).catch(console.error);
    }
  };

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Manage Seekers</span>
        <span className="topbar-badge">{filtered.length}</span>
      </div>
      <div className="page-content">
        <div className="flex gap-12 mb-16" style={{ flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
            <span>🔍</span>
            <input placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="chips">
          {FILTERS.map(f => <div key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</div>)}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">👥</div><p>No seekers found.</p></div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>User</th><th>Email</th><th>Joined</th><th>Requests</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="flex items-center gap-12">
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-card2)', border: '1px solid var(--border2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>👤</div>
                          <span style={{ fontWeight: 600 }}>{u.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="text-dim fs-13">{u.email || '—'}</td>
                      <td className="fs-12 text-dim">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td className="fw-700">{u.stats?.totalRequests || 0}</td>
                      <td>
                        <span className={`badge ${u.disabled ? 'badge-red' : 'badge-green'}`}>
                          {u.disabled ? 'DISABLED' : 'ACTIVE'}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-8">
                          <button className={`btn btn-sm ${u.disabled ? 'btn-success' : ''}`}
                            style={!u.disabled ? { background: 'var(--amber-dim)', color: 'var(--amber)', border: '1px solid rgba(255,171,0,0.3)' } : {}}
                            onClick={() => handleToggle(u)}>
                            {u.disabled ? 'Enable' : 'Disable'}
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u)}>Delete</button>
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
