import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';

export default function SettingsPage() {
  const { user, profile, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    adminService.computeLiveStats().then(d => { setStats(d); setLoading(false); });
  }, []);

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      setLoggingOut(true);
      await logout().catch(console.error);
    }
  };

  const checks = [
    { label: 'Firebase Connection',  ok: true,  icon: '🔥' },
    { label: 'Firestore Database',   ok: !!stats, icon: '🗄' },
    { label: 'Auth System',          ok: !!user,  icon: '🔐' },
    { label: 'Admin Role Verified',  ok: profile?.role === 'admin', icon: '✅' },
  ];

  const Row = ({ label, value }) => (
    <div className="flex justify-between items-center" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
      <span className="fs-13 text-muted fw-600">{label}</span>
      <span className="fs-13 fw-700">{value}</span>
    </div>
  );

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Settings</span>
      </div>
      <div className="page-content">
        <div className="grid-2" style={{ gap: 24 }}>
          {/* Admin Profile */}
          <div>
            <div className="card mb-16">
              <div className="section-title mb-16">🔐 Admin Profile</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--cyan-dim)', border: '2px solid var(--cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, flexShrink: 0 }}>👤</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>{profile?.name || 'Administrator'}</div>
                  <div className="text-cyan fw-600 fs-13">Super Admin</div>
                  <div className="text-dim fs-12">{user?.email || '—'}</div>
                </div>
              </div>
              <Row label="Email"    value={user?.email || '—'} />
              <Row label="UID"      value={<code style={{ fontSize: 11, color: 'var(--cyan)' }}>{user?.uid?.slice(0, 16) || '—'}…</code>} />
              <Row label="Role"     value={<span className="badge badge-cyan">{profile?.role?.toUpperCase() || 'ADMIN'}</span>} />
              <Row label="Status"   value={<span className="badge badge-green">ACTIVE</span>} />
            </div>

            {/* Logout */}
            <div className="card">
              <div className="section-title mb-16">⏻ Session</div>
              <p className="fs-13 text-muted mb-16">You are logged into the Helping Hand admin portal. Sign out to end your session securely.</p>
              <button className="btn btn-danger" style={{ width: '100%', height: 44 }} onClick={handleLogout} disabled={loggingOut}>
                {loggingOut ? 'Signing out…' : '⏻ Sign Out'}
              </button>
            </div>
          </div>

          {/* System Status */}
          <div>
            <div className="card mb-16">
              <div className="section-title mb-16">🔧 System Status</div>
              {checks.map(c => (
                <div key={c.label} className="flex justify-between items-center" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-12">
                    <span style={{ fontSize: 18 }}>{c.icon}</span>
                    <span className="fs-13 fw-600">{c.label}</span>
                  </div>
                  <span className={`badge ${c.ok ? 'badge-green' : 'badge-red'}`}>{c.ok ? '✓ OK' : '✕ FAIL'}</span>
                </div>
              ))}
            </div>

            {/* Platform Stats */}
            <div className="card mb-16">
              <div className="section-title mb-16">📊 Platform Overview</div>
              {loading ? (
                <div className="loading-center" style={{ padding: '20px 0' }}><div className="spinner" /></div>
              ) : (
                <>
                  <Row label="Total Seekers"     value={<span className="text-cyan fw-700">{stats?.totalSeekers ?? 0}</span>} />
                  <Row label="Total Helpers"     value={<span className="text-cyan fw-700">{stats?.totalHelpers ?? 0}</span>} />
                  <Row label="Active Requests"   value={<span className="text-amber fw-700">{stats?.activeRequests ?? 0}</span>} />
                  <Row label="Completed Requests"value={<span className="text-green fw-700">{stats?.completedRequests ?? 0}</span>} />
                </>
              )}
            </div>

            {/* About */}
            <div className="card">
              <div className="section-title mb-16">ℹ️ About</div>
              <Row label="App"      value="Helping Hand" />
              <Row label="Panel"    value="Admin Web Dashboard v1.0" />
              <Row label="Project"  value="helping-hand-c8e3a" />
              <Row label="Database" value="Cloud Firestore (Default)" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
