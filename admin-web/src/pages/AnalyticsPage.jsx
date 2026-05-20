import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const TIME_RANGES = ['24H', '7D', '30D', 'ALL'];
const ms = { '24H': 86400000, '7D': 604800000, '30D': 2592000000, 'ALL': Infinity };

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [catStats, setCatStats] = useState({});
  const [range, setRange] = useState('7D');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.computeLiveStats().then(d => { setStats(d); setLoading(false); });
    const u1 = adminService.subscribeToAllRequests(setRequests);
    const u2 = adminService.subscribeToCategoryStats(setCatStats);
    return () => { u1(); u2(); };
  }, []);

  const now = Date.now();
  const filtered = requests.filter(r => now - (r.createdAt || 0) < ms[range]);
  const total = filtered.length;
  const completed = filtered.filter(r => r.status === 'COMPLETED').length;
  const active = filtered.filter(r => ['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(r.status)).length;
  const compRate = total ? Math.round((completed / total) * 100) : 0;

  const avgResp = (() => {
    const wr = filtered.filter(r => r.acceptedAt && r.createdAt);
    if (!wr.length) return 'N/A';
    const avg = wr.reduce((s, r) => s + (r.acceptedAt - r.createdAt) / 60000, 0) / wr.length;
    return avg < 60 ? `${Math.round(avg)}m` : `${(avg / 60).toFixed(1)}h`;
  })();

  const statusDist = [
    { label: 'Pending',     count: filtered.filter(r => r.status === 'PENDING').length,     color: '#FFAB00' },
    { label: 'Accepted',    count: filtered.filter(r => r.status === 'ACCEPTED').length,    color: '#00A8FF' },
    { label: 'In Progress', count: filtered.filter(r => r.status === 'IN_PROGRESS').length, color: '#00E5FF' },
    { label: 'Completed',   count: filtered.filter(r => r.status === 'COMPLETED').length,   color: '#00C853' },
  ];

  const catTotal = Object.values(catStats).reduce((s, c) => s + c.total, 0) || 1;
  const catList = Object.entries(catStats)
    .map(([name, d]) => ({ name, pct: Math.round((d.total / catTotal) * 100), ...d }))
    .sort((a, b) => b.total - a.total);

  const MetricCard = ({ icon, value, label }) => (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 24, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)' }}>{value}</div>
      <div className="fs-12 text-dim" style={{ marginTop: 4, fontWeight: 700, letterSpacing: 0.5 }}>{label}</div>
    </div>
  );

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Analytics</span>
      </div>
      <div className="page-content">
        {/* Time Range */}
        <div className="time-range-chips">
          {TIME_RANGES.map(t => (
            <div key={t} className={`time-chip ${range === t ? 'active' : ''}`} onClick={() => setRange(t)}>{t}</div>
          ))}
        </div>

        {/* Metrics */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <MetricCard icon="📊" value={total}      label="Total Requests" />
          <MetricCard icon="✅" value={`${compRate}%`} label="Completion Rate" />
          <MetricCard icon="⚡" value={active}     label="Active Now" />
          <MetricCard icon="⏱" value={avgResp}    label="Avg Response" />
        </div>

        <div className="grid-2" style={{ gap: 24, marginBottom: 24 }}>
          {/* User Overview */}
          <div className="card">
            <div className="section-title mb-16">User Overview</div>
            <div className="flex gap-12">
              <div className="flex items-center gap-12 flex-1">
                <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>👥</div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 800 }}>{loading ? '…' : stats?.totalSeekers ?? 0}</div>
                  <div className="fs-12 text-dim fw-700">SEEKERS</div>
                </div>
              </div>
              <div style={{ width: 1, background: 'var(--border)' }} />
              <div className="flex items-center gap-12 flex-1">
                <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🤝</div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 800 }}>{loading ? '…' : stats?.totalHelpers ?? 0}</div>
                  <div className="fs-12 text-dim fw-700">HELPERS</div>
                </div>
              </div>
            </div>
          </div>

          {/* Status Distribution */}
          <div className="card">
            <div className="section-title mb-16">Status Distribution</div>
            {statusDist.map(s => (
              <div key={s.label} className="flex items-center gap-12" style={{ marginBottom: 12 }}>
                <div style={{ width: 80, fontSize: 12, fontWeight: 700, color: s.color }}>{s.label}</div>
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-fill" style={{ width: `${total ? (s.count / total) * 100 : 0}%`, background: s.color }} />
                </div>
                <div style={{ width: 30, textAlign: 'right', fontWeight: 700, fontSize: 14, color: s.color }}>{s.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="section-title">Category Breakdown</div>
        {catList.length === 0 ? (
          <div className="empty-state"><p>No category data yet.</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {catList.map(c => (
              <div key={c.name} className="card card-sm">
                <div className="flex items-center gap-12 mb-8">
                  <div style={{ fontSize: 20, width: 40, height: 40, borderRadius: 10, background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>📦</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{c.name}</div>
                    <div className="fs-12 text-dim">{c.total} total · {c.active} active · {c.completed} done</div>
                  </div>
                  <span className="text-cyan fw-700 fs-13">{c.pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
