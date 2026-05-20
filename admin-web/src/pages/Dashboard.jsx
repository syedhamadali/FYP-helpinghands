import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/adminService';

const getTimeAgo = (ts) => {
  if (!ts) return '';
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

const statusColor = { PENDING: 'badge-amber', ACCEPTED: 'badge-blue', IN_PROGRESS: 'badge-cyan', COMPLETED: 'badge-green' };

export default function Dashboard() {
  const navigate = useNavigate();
  const [liveStats, setLiveStats] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);
  const [categoryStats, setCategoryStats] = useState({});

  useEffect(() => {
    adminService.computeLiveStats().then(setLiveStats);
    const u1 = adminService.subscribeToAllRequests(data => setRecentRequests(data.slice(0, 8)));
    const u2 = adminService.subscribeToCategoryStats(setCategoryStats);
    return () => { u1(); u2(); };
  }, []);

  const stats = [
    { label: 'SEEKERS', value: liveStats?.totalSeekers ?? '—', icon: '👥', path: '/seekers' },
    { label: 'HELPERS', value: liveStats?.totalHelpers ?? '—', icon: '🤝', path: '/helpers' },
    { label: 'ACTIVE', value: liveStats?.activeRequests ?? '—', icon: '⚡', path: '/requests' },
    { label: 'COMPLETED', value: liveStats?.completedRequests ?? '—', icon: '✅', path: '/requests' },
  ];

  const totalReqs = Object.values(categoryStats).reduce((s, c) => s + c.total, 0) || 1;
  const catList = Object.entries(categoryStats)
    .map(([name, d]) => ({ name, pct: Math.round((d.total / totalReqs) * 100), total: d.total }))
    .sort((a, b) => b.total - a.total).slice(0, 6);

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Dashboard</span>
        <span className="topbar-badge">LIVE</span>
      </div>
      <div className="page-content">
        {/* Stats */}
        <div className="stats-grid">
          {stats.map(s => (
            <div key={s.label} className="stat-card" onClick={() => navigate(s.path)}>
              <div className="stat-icon-box">{s.icon}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ gap: 24 }}>
          {/* Recent Requests */}
          <div>
            <div className="section-header">
              <span className="section-title">Recent Requests</span>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/requests')}>View All</button>
            </div>
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Status</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRequests.length === 0 ? (
                      <tr><td colSpan={3} className="text-dim" style={{ textAlign: 'center', padding: 30 }}>No requests yet</td></tr>
                    ) : recentRequests.map(r => (
                      <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/requests/${r.id}`)}>
                        <td style={{ fontWeight: 600 }}>{r.title || r.category || 'Help Request'}</td>
                        <td><span className={`badge ${statusColor[r.status] || 'badge-gray'}`}>{r.status}</span></td>
                        <td className="text-dim fs-12">{getTimeAgo(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div>
            <div className="section-header">
              <span className="section-title">Category Breakdown</span>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/categories')}>Manage</button>
            </div>
            <div className="card">
              {catList.length === 0 ? (
                <div className="empty-state"><p>No request data yet.</p></div>
              ) : catList.map(c => (
                <div key={c.name} style={{ marginBottom: 16 }}>
                  <div className="flex justify-between items-center mb-4">
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{c.name}</span>
                    <span className="text-cyan fw-700 fs-13">{c.pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${c.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
