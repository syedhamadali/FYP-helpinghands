// Admin Service — same business logic as mobile adminService.js
// Re-written to use Firebase Web SDK (v9 modular) instead of RN Firebase
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, limit, where,
} from 'firebase/firestore';
import { db, collections } from '../firebase/config';

// Helper: increment (web SDK uses FieldValue differently, so we compute)
const inc = (cur = 0, amount = 1) => cur + amount;

export const adminService = {
  // ─── PLATFORM STATS / ANALYTICS ──────────────────────────────────
  getPlatformStats: async () => {
    try {
      const snap = await getDoc(doc(db, collections.analytics, 'platform_stats'));
      if (snap.exists()) return snap.data();
      return { totalHelpers: 0, totalSeekers: 0, activeRequests: 0, completedRequests: 0 };
    } catch (err) {
      console.error('getPlatformStats:', err);
      return null;
    }
  },

  subscribeToPlatformStats: (callback) => {
    return onSnapshot(doc(db, collections.analytics, 'platform_stats'), (snap) => {
      callback(snap.exists() ? snap.data() : { totalHelpers: 0, totalSeekers: 0, activeRequests: 0, completedRequests: 0 });
    }, (err) => { console.error(err); callback(null); });
  },

  subscribeToAnalytics: (callback) => adminService.subscribeToPlatformStats(callback),

  computeLiveStats: async () => {
    try {
      const [usersSnap, requestsSnap] = await Promise.all([
        getDocs(collection(db, collections.users)),
        getDocs(collection(db, collections.helpRequests)),
      ]);
      const users = usersSnap.docs.map(d => d.data());
      const reqs = requestsSnap.docs.map(d => d.data());
      return {
        totalHelpers: users.filter(u => u.role?.toLowerCase() === 'helper').length,
        totalSeekers: users.filter(u => u.role?.toLowerCase() === 'seeker').length,
        activeRequests: reqs.filter(r => ['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(r.status)).length,
        completedRequests: reqs.filter(r => r.status === 'COMPLETED').length,
      };
    } catch (err) {
      console.error('computeLiveStats:', err);
      return { totalHelpers: 0, totalSeekers: 0, activeRequests: 0, completedRequests: 0 };
    }
  },

  // ─── REQUESTS MANAGEMENT ─────────────────────────────────────────
  subscribeToAllRequests: (callback) => {
    return onSnapshot(collection(db, collections.helpRequests), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      callback(data);
    }, (err) => { console.error(err); callback([]); });
  },

  updateRequestStatus: async (requestId, status) => {
    await updateDoc(doc(db, collections.helpRequests, requestId), { status, updatedAt: Date.now() });
    await adminService.logActivity('Request Status Updated', `Request ${requestId} → ${status}`, 'request');
  },

  deleteRequest: async (requestId) => {
    await deleteDoc(doc(db, collections.helpRequests, requestId));
    await adminService.logActivity('Request Deleted', `Request ${requestId} removed`, 'request');
  },

  getRequest: async (requestId) => {
    const snap = await getDoc(doc(db, collections.helpRequests, requestId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },

  // ─── COMPLAINTS ──────────────────────────────────────────────────
  subscribeToComplaints: (callback) => {
    const q = query(collection(db, collections.complaints), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => { console.error(err); callback([]); });
  },

  resolveComplaint: async (complaintId) => {
    await updateDoc(doc(db, collections.complaints, complaintId), { status: 'Resolved', resolvedAt: Date.now() });
    await adminService.logActivity('Complaint Resolved', `Complaint ${complaintId} resolved`, 'complaint');
  },

  updateComplaintStatus: async (complaintId, status) => {
    await updateDoc(doc(db, collections.complaints, complaintId), { status, updatedAt: Date.now() });
  },

  deleteComplaint: async (complaintId) => {
    await deleteDoc(doc(db, collections.complaints, complaintId));
  },

  // ─── ACTIVITY LOG ────────────────────────────────────────────────
  logActivity: async (title, body, type = 'system') => {
    try {
      await addDoc(collection(db, collections.activityLog), { title, body, type, createdAt: Date.now() });
    } catch (err) { console.error('logActivity:', err); }
  },

  subscribeToActivityLog: (callback, lim = 30) => {
    const q = query(collection(db, collections.activityLog), orderBy('createdAt', 'desc'), limit(lim));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => { console.error(err); callback([]); });
  },

  // ─── FEEDBACK / REVIEWS ──────────────────────────────────────────
  subscribeToFeedback: (callback) => {
    const q = query(collection(db, collections.reviews), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => { console.error(err); callback([]); });
  },

  resolveFeedback: async (feedbackId) => {
    await updateDoc(doc(db, collections.reviews, feedbackId), { resolved: true, resolvedAt: Date.now() });
  },

  // ─── NOTIFICATIONS ───────────────────────────────────────────────
  subscribeToNotifications: (callback) => {
    const q = query(collection(db, collections.notifications), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => { console.error(err); callback([]); });
  },

  sendNotification: async (notification) => {
    const ref = await addDoc(collection(db, collections.notifications), {
      ...notification, status: 'SENT', createdAt: Date.now(),
    });
    await adminService.logActivity('Notification Sent', notification.title, 'system');
    return ref.id;
  },

  deleteNotification: async (notificationId) => {
    await deleteDoc(doc(db, collections.notifications, notificationId));
  },

  // ─── CATEGORIES ──────────────────────────────────────────────────
  subscribeToCategories: (callback) => {
    const q = query(collection(db, collections.categories), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => { console.error(err); callback([]); });
  },

  addCategory: async (category) => {
    const ref = await addDoc(collection(db, collections.categories), {
      ...category, active: true, createdAt: Date.now(),
    });
    await adminService.logActivity('Category Added', category.name, 'system');
    return ref.id;
  },

  updateCategory: async (categoryId, data) => {
    await updateDoc(doc(db, collections.categories, categoryId), { ...data, updatedAt: Date.now() });
  },

  deleteCategory: async (categoryId) => {
    await deleteDoc(doc(db, collections.categories, categoryId));
    await adminService.logActivity('Category Deleted', `Category ${categoryId} removed`, 'system');
  },

  // ─── USER MANAGEMENT ─────────────────────────────────────────────
  subscribeToUsers: (role, callback) => {
    return onSnapshot(collection(db, collections.users), (snap) => {
      let data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      if (role) data = data.filter(u => u.role?.toLowerCase() === role.toLowerCase());
      callback(data);
    }, (err) => { console.error(err); callback([]); });
  },

  disableUser: async (userId) => {
    await updateDoc(doc(db, collections.users, userId), { disabled: true, updatedAt: Date.now() });
    await adminService.logActivity('User Disabled', `User ${userId} disabled`, 'user');
  },

  enableUser: async (userId) => {
    await updateDoc(doc(db, collections.users, userId), { disabled: false, updatedAt: Date.now() });
    await adminService.logActivity('User Enabled', `User ${userId} enabled`, 'user');
  },

  verifyHelper: async (userId, name) => {
    await updateDoc(doc(db, collections.users, userId), { verified: true, updatedAt: Date.now() });
    await adminService.logActivity('Helper Verified', `${name || 'A helper'} has been verified`, 'user');
  },

  deleteUserData: async (userId) => {
    await deleteDoc(doc(db, collections.users, userId));
    await adminService.logActivity('User Deleted', `User ${userId} data removed`, 'user');
  },

  // ─── CATEGORY STATS FROM REQUESTS ────────────────────────────────
  subscribeToCategoryStats: (callback) => {
    return onSnapshot(collection(db, collections.helpRequests), (snap) => {
      const stats = {};
      snap.docs.forEach(d => {
        const data = d.data();
        const cat = data.category || 'Other';
        if (!stats[cat]) stats[cat] = { total: 0, active: 0, completed: 0 };
        stats[cat].total++;
        if (['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(data.status)) stats[cat].active++;
        if (data.status === 'COMPLETED') stats[cat].completed++;
      });
      callback(stats);
    }, (err) => { console.error(err); callback({}); });
  },

  // ─── SECURITY LOGS ───────────────────────────────────────────────
  logSecurityEvent: async (event, detail, severity = 'info', uid = null) => {
    try {
      await addDoc(collection(db, collections.securityLogs), {
        event, detail, severity, uid, createdAt: Date.now(),
      });
    } catch (err) { console.error('logSecurityEvent:', err); }
  },

  subscribeToSecurityLogs: (callback, lim = 50) => {
    const q = query(collection(db, collections.securityLogs), orderBy('createdAt', 'desc'), limit(lim));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => { console.error(err); callback([]); });
  },

  clearSecurityLogs: async () => {
    const snap = await getDocs(collection(db, collections.securityLogs));
    await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
    await adminService.logActivity('Security Logs Cleared', 'All security logs deleted by admin', 'system');
  },
};
