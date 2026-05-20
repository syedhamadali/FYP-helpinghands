import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/',                  icon: '🏠', label: 'Dashboard' },
  { to: '/seekers',           icon: '👥', label: 'Seekers' },
  { to: '/helpers',           icon: '🤝', label: 'Helpers' },
  { to: '/requests',          icon: '📋', label: 'Requests' },
  { to: '/complaints',        icon: '💬', label: 'Complaints' },
  { to: '/analytics',         icon: '📊', label: 'Analytics' },
  { to: '/categories',        icon: '🏷️', label: 'Categories' },
  { to: '/notifications',     icon: '🔔', label: 'Notifications' },
  { to: '/feedback',          icon: '⭐', label: 'Feedback' },
  { to: '/activity-log',      icon: '📋', label: 'Activity Log' },
  { to: '/security-logs',     icon: '🔒', label: 'Security Logs' },
  { to: '/settings',          icon: '⚙️', label: 'Settings' },
];

export default function Sidebar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out?')) {
      await logout();
      navigate('/login');
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-title">⚡ Helping Hand</div>
        <div className="sidebar-logo-sub">Admin Control Panel</div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">👤</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{profile?.name || user?.email?.split('@')[0] || 'Admin'}</div>
            <div className="sidebar-user-role">SUPER ADMIN</div>
          </div>
          <button className="btn-logout" onClick={handleLogout} title="Logout">⏻</button>
        </div>
      </div>
    </aside>
  );
}
