import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '../services/adminService';

const statusColor = { PENDING: 'badge-amber', ACCEPTED: 'badge-blue', IN_PROGRESS: 'badge-cyan', COMPLETED: 'badge-green' };

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [req, setReq] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getRequest(id).then(data => { setReq(data); setLoading(false); });
  }, [id]);

  const handleStatusChange = async (next) => {
    if (window.confirm(`Change status to ${next}?`)) {
      await adminService.updateRequestStatus(id, next);
      setReq(prev => ({ ...prev, status: next }));
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!req) return <div className="page-content"><p className="text-dim">Request not found.</p></div>;

  const nextStatus = { PENDING: 'ACCEPTED', ACCEPTED: 'IN_PROGRESS', IN_PROGRESS: 'COMPLETED' }[req.status];
  const fmt = ts => ts ? new Date(ts).toLocaleString() : 'N/A';

  return (
    <>
      <div className="topbar">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/requests')}>← Back</button>
        <span className="topbar-title" style={{ marginLeft: 12 }}>Request Details</span>
        <span className={`badge ${statusColor[req.status] || 'badge-gray'}`}>{req.status}</span>
      </div>
      <div className="page-content">
        <div className="grid-2" style={{ gap: 24 }}>
          <div>
            <div className="card mb-16">
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>{req.title || req.category || 'Help Request'}</h3>
              <p className="text-muted fs-13">{req.description || 'No description provided.'}</p>
            </div>

            <div className="card">
              <div className="section-title mb-16">Details</div>
              {[
                ['Category', req.category || '—'],
                ['Seeker', req.seekerName || '—'],
                ['Helper', req.helperName || 'Unassigned'],
                ['Location', req.location || '—'],
                ['Created', fmt(req.createdAt)],
                ['Updated', fmt(req.updatedAt)],
                ['Accepted At', fmt(req.acceptedAt)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span className="text-dim fs-12 fw-700" style={{ letterSpacing: '0.5px' }}>{k.toUpperCase()}</span>
                  <span className="fs-13 fw-600">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="card mb-16">
              <div className="section-title mb-16">Actions</div>
              <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
                {nextStatus && (
                  <button className="btn btn-primary" onClick={() => handleStatusChange(nextStatus)}>
                    Mark as {nextStatus}
                  </button>
                )}
                <button className="btn btn-danger" onClick={async () => {
                  if (window.confirm('Delete this request permanently?')) {
                    await adminService.deleteRequest(id);
                    navigate('/requests');
                  }
                }}>Delete Request</button>
              </div>
            </div>

            <div className="card">
              <div className="section-title mb-16">Request ID</div>
              <code style={{ color: 'var(--cyan)', fontSize: 12, wordBreak: 'break-all' }}>{req.id}</code>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
