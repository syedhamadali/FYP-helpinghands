import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';

import LoginPage        from './pages/LoginPage';
import Dashboard        from './pages/Dashboard';
import SeekersPage      from './pages/SeekersPage';
import HelpersPage      from './pages/HelpersPage';
import RequestsPage     from './pages/RequestsPage';
import RequestDetailPage from './pages/RequestDetailPage';
import ComplaintsPage   from './pages/ComplaintsPage';
import AnalyticsPage    from './pages/AnalyticsPage';
import CategoriesPage   from './pages/CategoriesPage';
import NotificationsPage from './pages/NotificationsPage';
import FeedbackPage     from './pages/FeedbackPage';
import ActivityLogPage  from './pages/ActivityLogPage';
import SecurityLogsPage from './pages/SecurityLogsPage';
import SettingsPage     from './pages/SettingsPage';

// ── Admin-only guard ──────────────────────────────────────────────────────────
function RequireAdmin({ children }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <div style={{ color: 'var(--text-dim)', fontSize: 14 }}>Loading admin portal…</div>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // If profile loaded and role is not admin, deny access
  if (profile && profile.role !== 'admin') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)', padding: 24 }}>
        <div style={{ textAlign: 'center', maxWidth: 360 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🚫</div>
          <h2 style={{ color: 'var(--red)', marginBottom: 8 }}>Access Denied</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
            This portal is restricted to administrators only. Seekers and Helpers should use the mobile app.
          </p>
          <button className="btn btn-danger" onClick={() => { import('./context/AuthContext').then(({ auth }) => {}); window.location.href = '/login'; }}>
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return children;
}

// ── Admin Layout (sidebar + content) ─────────────────────────────────────────
function AdminLayout({ children }) {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main">{children}</div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />

      <Route path="/" element={
        <RequireAdmin>
          <AdminLayout><Dashboard /></AdminLayout>
        </RequireAdmin>
      } />
      <Route path="/seekers" element={
        <RequireAdmin><AdminLayout><SeekersPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/helpers" element={
        <RequireAdmin><AdminLayout><HelpersPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/requests" element={
        <RequireAdmin><AdminLayout><RequestsPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/requests/:id" element={
        <RequireAdmin><AdminLayout><RequestDetailPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/complaints" element={
        <RequireAdmin><AdminLayout><ComplaintsPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/analytics" element={
        <RequireAdmin><AdminLayout><AnalyticsPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/categories" element={
        <RequireAdmin><AdminLayout><CategoriesPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/notifications" element={
        <RequireAdmin><AdminLayout><NotificationsPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/feedback" element={
        <RequireAdmin><AdminLayout><FeedbackPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/activity-log" element={
        <RequireAdmin><AdminLayout><ActivityLogPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/security-logs" element={
        <RequireAdmin><AdminLayout><SecurityLogsPage /></AdminLayout></RequireAdmin>
      } />
      <Route path="/settings" element={
        <RequireAdmin><AdminLayout><SettingsPage /></AdminLayout></RequireAdmin>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
