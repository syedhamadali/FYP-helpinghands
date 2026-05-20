import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const fmt = ts => ts ? new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const unsub = adminService.subscribeToFeedback(d => { setFeedback(d); setLoading(false); });
    return unsub;
  }, []);

  const filtered = feedback.filter(f => {
    if (filter === 'Unresolved') return !f.resolved;
    if (filter === 'Resolved')   return  f.resolved;
    return true;
  });

  const handleResolve = async (id) => {
    if (window.confirm('Mark this feedback as resolved?')) {
      await adminService.resolveFeedback(id).catch(console.error);
    }
  };

  const Stars = ({ rating }) => (
    <span style={{ color: '#FFAB00', fontSize: 14 }}>
      {'★'.repeat(Math.min(rating || 0, 5))}{'☆'.repeat(Math.max(5 - (rating || 0), 0))}
    </span>
  );

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Feedback &amp; Reviews</span>
        <span className="topbar-badge">{filtered.length}</span>
      </div>
      <div className="page-content">
        <div className="chips">
          {['All', 'Unresolved', 'Resolved'].map(f => (
            <div key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</div>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">⭐</div><p>No feedback yet.</p></div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>From</th><th>Rating</th><th>Comment</th><th>Date</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map(f => (
                    <tr key={f.id} style={{ opacity: f.resolved ? 0.75 : 1 }}>
                      <td style={{ fontWeight: 600 }}>{f.seekerName || f.userName || 'Anonymous'}</td>
                      <td><Stars rating={f.rating} /></td>
                      <td className="fs-13 text-muted" style={{ maxWidth: 300 }}>{f.comment || f.text || '—'}</td>
                      <td className="fs-12 text-dim">{fmt(f.createdAt)}</td>
                      <td><span className={`badge ${f.resolved ? 'badge-green' : 'badge-amber'}`}>{f.resolved ? 'RESOLVED' : 'OPEN'}</span></td>
                      <td>
                        {!f.resolved && (
                          <button className="btn btn-success btn-sm" onClick={() => handleResolve(f.id)}>✓ Resolve</button>
                        )}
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
