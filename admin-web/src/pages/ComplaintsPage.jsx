import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const STATUS_TABS = ['Open', 'In Progress', 'Resolved'];
const priorityInfo = (p) => {
  switch (p) {
    case 'HIGH':   return { label: 'HIGH',   cls: 'badge-red' };
    case 'MEDIUM': return { label: 'MEDIUM', cls: 'badge-amber' };
    default:       return { label: 'LOW',    cls: 'badge-cyan' };
  }
};
const fmt = (ts) => ts ? new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeStatus, setActiveStatus] = useState('Open');

  useEffect(() => {
    const unsub = adminService.subscribeToComplaints(data => { setComplaints(data); setLoading(false); });
    return unsub;
  }, []);

  const filtered = complaints.filter(c => {
    if (activeStatus === 'Open'       && c.status !== 'Open')        return false;
    if (activeStatus === 'In Progress'&& c.status !== 'In Progress') return false;
    if (activeStatus === 'Resolved'   && c.status !== 'Resolved')    return false;
    const q = search.toLowerCase();
    return !q || (c.userName || '').toLowerCase().includes(q) || (c.text || '').toLowerCase().includes(q);
  });

  const handleResolve = async (id) => {
    if (window.confirm('Mark this complaint as resolved?')) {
      await adminService.resolveComplaint(id).catch(console.error);
    }
  };

  const handleProgress = (id) => adminService.updateComplaintStatus(id, 'In Progress').catch(console.error);
  const handleDelete  = async (id) => {
    if (window.confirm('Delete this complaint?')) await adminService.deleteComplaint(id).catch(console.error);
  };

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Support &amp; Complaints</span>
        <span className="topbar-badge" style={{ background: 'var(--purple-dim)', color: '#C084FC', borderColor: 'rgba(192,132,252,0.3)' }}>{filtered.length}</span>
      </div>
      <div className="page-content">
        <div className="flex gap-12 mb-16" style={{ flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
            <span>🔍</span>
            <input placeholder="Search complaints…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="status-tabs">
          {STATUS_TABS.map(s => (
            <div key={s} className={`status-tab ${activeStatus === s ? 'active' : ''}`} onClick={() => setActiveStatus(s)}>{s}</div>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">💬</div><p>No {activeStatus.toLowerCase()} complaints.</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {filtered.map(item => {
              const pri = priorityInfo(item.priority);
              const isResolved = item.status === 'Resolved';
              return (
                <div key={item.id} className="card" style={{ opacity: isResolved ? 0.75 : 1, borderColor: isResolved ? 'var(--border)' : undefined }}>
                  <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-12">
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--purple-dim)', border: '1px solid rgba(123,47,190,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>👤</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: isResolved ? 'var(--text-dim)' : 'var(--text-primary)' }}>
                          {item.userName || 'Anonymous'}
                        </div>
                        <div className="fs-12 text-dim">{fmt(item.createdAt)}</div>
                      </div>
                    </div>
                    <span className={`badge ${isResolved ? 'badge-gray' : pri.cls}`}>
                      {isResolved ? 'RESOLVED' : pri.label}
                    </span>
                  </div>

                  <div className="flex gap-8 mb-8">
                    <span className="badge badge-gray">{item.category || 'General'}</span>
                    <span className={`badge ${isResolved ? 'badge-gray' : 'badge-cyan'}`}>{item.status || 'Open'}</span>
                  </div>

                  <p style={{ fontSize: 14, color: isResolved ? 'var(--text-dim)' : 'var(--text-muted)', lineHeight: 1.6, marginBottom: 14 }}>
                    {item.text || item.description || 'No description provided.'}
                  </p>

                  {!isResolved ? (
                    <div className="flex gap-8">
                      <button className="btn btn-sm btn-ghost" onClick={() => handleProgress(item.id)}>📋 In Progress</button>
                      <button className="btn btn-sm btn-success" onClick={() => handleResolve(item.id)}>✓ Resolve</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item.id)}>🗑</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <span className="badge badge-green">✓ Resolved</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
