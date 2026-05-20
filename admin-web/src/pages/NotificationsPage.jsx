import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const TARGET_OPTIONS = ['All Users', 'Seekers Only', 'Helpers Only', 'Specific User'];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', target: 'All Users' });

  useEffect(() => {
    const unsub = adminService.subscribeToNotifications(d => { setNotifications(d); setLoading(false); });
    return unsub;
  }, []);

  const handleSend = async () => {
    if (!form.title.trim() || !form.message.trim()) return alert('Please fill in title and message.');
    setSending(true);
    await adminService.sendNotification({ title: form.title.trim(), message: form.message.trim(), target: form.target }).catch(console.error);
    setForm({ title: '', message: '', target: 'All Users' });
    setShowForm(false);
    setSending(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this notification?')) await adminService.deleteNotification(id).catch(console.error);
  };

  const fmt = ts => ts ? new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Global Notifications</span>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Send Notification'}
        </button>
      </div>
      <div className="page-content">
        {/* Compose Form */}
        {showForm && (
          <div className="card mb-24">
            <div className="section-title mb-16">📢 Compose Notification</div>
            <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">TITLE</label>
                <input className="input" placeholder="Notification title…" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">TARGET AUDIENCE</label>
                <select className="input" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))}>
                  {TARGET_OPTIONS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group mb-16">
              <label className="form-label">MESSAGE</label>
              <textarea className="input" rows={3} placeholder="Notification message…" value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                style={{ resize: 'vertical', minHeight: 80 }} />
            </div>
            <button className="btn btn-primary" onClick={handleSend} disabled={sending}>
              {sending ? 'Sending…' : '📤 Send Now'}
            </button>
          </div>
        )}

        {/* Notifications List */}
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔔</div>
            <p>No notifications sent yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.map(n => (
              <div key={n.id} className="notif-card">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-12">
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🔔</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{n.title}</div>
                      <div className="fs-12 text-dim">{fmt(n.createdAt)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <span className="badge badge-cyan">{n.target || 'All Users'}</span>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(n.id)}>🗑</button>
                  </div>
                </div>
                <p className="fs-13 text-muted" style={{ paddingLeft: 48 }}>{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
