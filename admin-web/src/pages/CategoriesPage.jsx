import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

const ICON_OPTIONS = [
  { icon: '🚑', name: 'Medical' }, { icon: '🍎', name: 'Food' }, { icon: '🚗', name: 'Transport' },
  { icon: '🏠', name: 'Shelter' }, { icon: '🛠️', name: 'Repair' }, { icon: '🏥', name: 'Health' },
  { icon: '🍴', name: 'Meals' },  { icon: '📦', name: 'General' }, { icon: '🌪️', name: 'Disaster' },
  { icon: '🩸', name: 'Blood' },  { icon: '🐾', name: 'Pets' },   { icon: '🌍', name: 'Community' },
  { icon: '👶', name: 'Kids' },   { icon: '💧', name: 'Water' },  { icon: '🛡️', name: 'Safety' },
  { icon: '❄️', name: 'Weather' },
];

const DEFAULT_CATS = [
  { name: 'Medical Emergencies', icon: '🚑' },
  { name: 'Food Shortages',      icon: '🍎' },
  { name: 'Transportation Issues', icon: '🚗' },
  { name: 'Temporary Shelter',   icon: '🏠' },
  { name: 'Home Repair',         icon: '🛠️' },
];

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CategoryForm({ name, icon, onNameChange, onIconChange, onSubmit, loading, label }) {
  return (
    <>
      <div className="form-group">
        <label className="form-label">CATEGORY NAME</label>
        <input className="input" placeholder="e.g. Medical Emergencies" value={name} onChange={e => onNameChange(e.target.value)} />
      </div>
      <div className="form-group">
        <label className="form-label">SELECT ICON</label>
        <div className="icon-grid">
          {ICON_OPTIONS.map(opt => (
            <div key={opt.icon} className={`icon-option ${icon === opt.icon ? 'selected' : ''}`} onClick={() => onIconChange(opt.icon)}>
              {opt.icon}
              <span>{opt.name}</span>
            </div>
          ))}
        </div>
      </div>
      <button className="btn btn-primary" style={{ width: '100%', height: 48, marginTop: 8 }} onClick={onSubmit} disabled={loading}>
        {loading ? '…' : label}
      </button>
    </>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('📦');

  const [editCat, setEditCat] = useState(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('📦');

  useEffect(() => {
    const unsub = adminService.subscribeToCategories(d => { setCategories(d); setLoading(false); });
    return unsub;
  }, []);

  const handleAdd = async () => {
    if (!newName.trim()) return alert('Please enter a name.');
    if (categories.some(c => c.name.toLowerCase() === newName.toLowerCase())) return alert('Name already exists.');
    setSaving(true);
    await adminService.addCategory({ name: newName.trim(), icon: newIcon, subCount: 0 }).catch(console.error);
    setNewName(''); setNewIcon('📦'); setShowAdd(false); setSaving(false);
  };

  const handleEdit = async () => {
    if (!editName.trim()) return alert('Please enter a name.');
    if (categories.some(c => c.id !== editCat.id && c.name.toLowerCase() === editName.toLowerCase())) return alert('Name already used.');
    setSaving(true);
    await adminService.updateCategory(editCat.id, { name: editName.trim(), icon: editIcon }).catch(console.error);
    setEditCat(null); setSaving(false);
  };

  const handleToggle = (cat) => adminService.updateCategory(cat.id, { active: !cat.active }).catch(console.error);

  const handleDelete = async (cat) => {
    if (window.confirm(`Delete "${cat.name}"? This affects existing requests.`)) {
      await adminService.deleteCategory(cat.id).catch(console.error);
    }
  };

  const handleSeed = async (removeOld) => {
    setLoading(true);
    if (removeOld) for (const c of categories) await adminService.deleteCategory(c.id);
    for (const c of DEFAULT_CATS) {
      if (!categories.find(x => x.name.toLowerCase() === c.name.toLowerCase())) {
        await adminService.addCategory({ name: c.name, icon: c.icon, subCount: 0 });
      }
    }
    setLoading(false);
    alert('Categories synchronized!');
  };

  const confirmSeed = () => {
    const choice = window.confirm('Keep existing categories? OK = Keep, Cancel = Remove old ones first.');
    handleSeed(!choice);
  };

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">Manage Categories</span>
        <div className="flex gap-8">
          <button className="btn btn-ghost btn-sm" onClick={confirmSeed}>🔄 Sync Defaults</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ New Category</button>
        </div>
      </div>
      <div className="page-content">
        {/* Stats overview */}
        <div className="grid-3" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total', value: categories.length, color: 'var(--cyan)' },
            { label: 'Active', value: categories.filter(c => c.active).length, color: 'var(--green)' },
            { label: 'Inactive', value: categories.filter(c => !c.active).length, color: 'var(--text-dim)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div className="fs-12 text-dim fw-700" style={{ letterSpacing: 1, marginTop: 4 }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <p style={{ marginBottom: 16 }}>No categories yet.</p>
            <button className="btn btn-primary" onClick={confirmSeed}>Add Default Categories</button>
          </div>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Icon</th><th>Name</th><th>Status</th><th>Created</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {categories.map(cat => (
                    <tr key={cat.id} style={{ opacity: cat.active ? 1 : 0.65 }}>
                      <td style={{ fontSize: 24 }}>{cat.icon || '📦'}</td>
                      <td style={{ fontWeight: 600 }}>{cat.name}</td>
                      <td>
                        <span className={`badge ${cat.active ? 'badge-green' : 'badge-gray'}`}>
                          {cat.active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td className="fs-12 text-dim">
                        {cat.createdAt ? new Date(cat.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <div className="flex gap-8">
                          <button className="btn btn-ghost btn-sm" onClick={() => { setEditCat(cat); setEditName(cat.name); setEditIcon(cat.icon || '📦'); }}>Edit</button>
                          <button className="btn btn-sm" style={{ background: cat.active ? 'var(--amber-dim)' : 'var(--green-dim)', color: cat.active ? 'var(--amber)' : 'var(--green)', border: `1px solid ${cat.active ? 'rgba(255,171,0,0.3)' : 'rgba(0,200,83,0.3)'}` }}
                            onClick={() => handleToggle(cat)}>
                            {cat.active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cat)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showAdd && (
        <Modal title="New Category" onClose={() => setShowAdd(false)}>
          <CategoryForm name={newName} icon={newIcon} onNameChange={setNewName} onIconChange={setNewIcon} onSubmit={handleAdd} loading={saving} label="Create Category" />
        </Modal>
      )}

      {editCat && (
        <Modal title="Edit Category" onClose={() => setEditCat(null)}>
          <CategoryForm name={editName} icon={editIcon} onNameChange={setEditName} onIconChange={setEditIcon} onSubmit={handleEdit} loading={saving} label="Save Changes" />
        </Modal>
      )}
    </>
  );
}
