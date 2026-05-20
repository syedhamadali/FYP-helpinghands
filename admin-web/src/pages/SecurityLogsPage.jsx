import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const sevClass = { success: 'sev-success', warning: 'sev-warning', danger: 'sev-danger', info: 'sev-info' };
const sevLabel = { success: '✓ Success', warning: '⚠ Warning', danger: '✕ Danger', info: 'ℹ Info' };
const fmt = ts => ts ? new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export default function SecurityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    const unsub = adminService.subscribeToSecurityLogs(d => { setLogs(d); setLoading(false); }, 100);
    return unsub;
  }, []);

  const severities = ['All', 'danger', 'warning', 'success', 'info'];
  const filtered = filter === 'All' ? logs : logs.filter(l => l.severity === filter);

  const handleClear = async () => {
    if (window.confirm('Clear ALL security logs? This cannot be undone.')) {
      setClearing(true);
      await adminService.clearSecurityLogs().catch(console.error);
      setClearing(false);
    }
  };

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Security Logs</span>
        <button className="btn btn-danger btn-sm" onClick={handleClear} disabled={clearing}>
          {clearing ? '…' : '🧹 Clear All Logs'}
        </button>
      </div>
      <div className="page-content">
        <div className="chips">
          {severities.map(s => (
            <div key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
              {s === 'All' ? 'All Events' : sevLabel[s]}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">🔒</div><p>No security events logged.</p></div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Severity</th><th>Event</th><th>Details</th><th>User UID</th><th>Time</th></tr>
                </thead>
                <tbody>
                  {filtered.map(log => (
                    <tr key={log.id}>
                      <td>
                        <span className={`badge ${sevClass[log.severity] || 'badge-gray'}`}>
                          {sevLabel[log.severity] || log.severity}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, fontSize: 13 }}>{log.event}</td>
                      <td className="fs-13 text-muted">{log.detail}</td>
                      <td>
                        {log.uid ? (
                          <code style={{ fontSize: 11, color: 'var(--cyan)', background: 'var(--cyan-dim)', padding: '2px 6px', borderRadius: 4 }}>
                            {log.uid.slice(0, 12)}…
                          </code>
                        ) : <span className="text-dim">—</span>}
                      </td>
                      <td className="fs-12 text-dim">{fmt(log.createdAt)}</td>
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
