import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const typeColors = { user: 'badge-cyan', request: 'badge-blue', complaint: 'badge-purple', system: 'badge-gray' };
const dotColors  = { user: '#00E5FF', request: '#00A8FF', complaint: '#C084FC', system: '#5D6B7E' };
const fmt = ts => ts ? new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export default function ActivityLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const unsub = adminService.subscribeToActivityLog(d => { setLogs(d); setLoading(false); }, 100);
    return unsub;
  }, []);

  const types = ['All', 'user', 'request', 'complaint', 'system'];
  const filtered = filter === 'All' ? logs : logs.filter(l => l.type === filter);

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Activity Log</span>
        <span className="topbar-badge">{filtered.length}</span>
      </div>
      <div className="page-content">
        <div className="chips">
          {types.map(t => (
            <div key={t} className={`chip ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>
              {t === 'All' ? 'All Activity' : t.charAt(0).toUpperCase() + t.slice(1)}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">📋</div><p>No activity yet.</p></div>
        ) : (
          <div className="card">
            {filtered.map(log => (
              <div key={log.id} className="log-item">
                <div className="log-dot" style={{ background: dotColors[log.type] || '#5D6B7E' }} />
                <div style={{ flex: 1 }}>
                  <div className="flex justify-between items-center mb-4">
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{log.title}</span>
                    <span className={`badge ${typeColors[log.type] || 'badge-gray'}`}>
                      {log.type || 'system'}
                    </span>
                  </div>
                  <div className="fs-13 text-muted mb-4">{log.body}</div>
                  <div className="fs-12 text-dim">{fmt(log.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
