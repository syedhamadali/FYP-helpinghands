import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const FILTERS = ['All', 'Verified', 'Pending', 'Disabled'];

export default function HelpersPage() {
  const [helpers, setHelpers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const unsub = adminService.subscribeToUsers('helper', data => { setHelpers(data); setLoading(false); });
    return unsub;
  }, []);

  const filtered = helpers.filter(u => {
    if (filter === 'Verified' && (!u.verified || u.disabled)) return false;
    if (filter === 'Pending'  && (u.verified  || u.disabled)) return false;
    if (filter === 'Disabled' && !u.disabled) return false;
    const q = search.toLowerCase();
    if (!q) return true;
    return (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  const handleVerify = async (u) => {
    if (window.confirm(`Mark ${u.name || 'this helper'} as verified?`)) {
      await adminService.verifyHelper(u.id, u.name).catch(console.error);
    }
  };

  const handleToggle = async (u) => {
    const action = u.disabled ? 'Enable' : 'Disable';
    if (window.confirm(`${action} ${u.name || 'this helper'}?`)) {
      u.disabled ? await adminService.enableUser(u.id) : await adminService.disableUser(u.id);
    }
  };

  const statusBadge = (u) => {
    if (u.disabled) return <span className="badge badge-red">DISABLED</span>;
    if (u.verified) return <span className="badge badge-green">VERIFIED ✓</span>;
    return <span className="badge badge-amber">PENDING</span>;
  };

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Manage Helpers</span>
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
          <div className="empty-state"><div className="empty-state-icon">🤝</div><p>No helpers found.</p></div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Helper</th><th>Email</th><th>Rating</th><th>Jobs Done</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="flex items-center gap-12">
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--cyan-dim)', border: '1px solid var(--cyan-dim2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>🤝</div>
                          <span style={{ fontWeight: 600 }}>{u.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="text-dim fs-13">{u.email || '—'}</td>
                      <td className="fw-700 text-cyan">
                        {u.stats?.rating ? `${u.stats.rating.toFixed(1)} ★` : <span className="text-dim">NEW</span>}
                      </td>
                      <td className="fw-700">{u.stats?.jobsCompleted || 0}</td>
                      <td>{statusBadge(u)}</td>
                      <td>
                        <div className="flex gap-8">
                          {!u.verified && !u.disabled && (
                            <button className="btn btn-sm" style={{ background: 'var(--cyan-dim)', color: 'var(--cyan)', border: '1px solid var(--cyan-dim2)' }}
                              onClick={() => handleVerify(u)}>Verify</button>
                          )}
                          <button className={`btn btn-sm ${u.disabled ? 'btn-success' : ''}`}
                            style={!u.disabled ? { background: 'var(--amber-dim)', color: 'var(--amber)', border: '1px solid rgba(255,171,0,0.3)' } : {}}
                            onClick={() => handleToggle(u)}>
                            {u.disabled ? 'Enable' : 'Disable'}
                          </button>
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
