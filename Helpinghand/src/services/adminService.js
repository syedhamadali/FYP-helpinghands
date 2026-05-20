import { db, collections } from '../firebase/firebaseConfig';
import firestore from '@react-native-firebase/firestore';

export const adminService = {
    // ─── PLATFORM STATS / ANALYTICS ──────────────────────────────────
    getPlatformStats: async () => {
        try {
            const doc = await db.collection(collections.analytics).doc('platform_stats').get();
            if (doc.exists) {
                return doc.data();
            }
            return {
                totalHelpers: 0,
                totalSeekers: 0,
                activeRequests: 0,
                completedRequests: 0
            };
        } catch (error) {
            console.error("Error fetching platform stats", error);
            return null;
        }
    },
    
    subscribeToPlatformStats: (callback) => {
        return db.collection(collections.analytics).doc('platform_stats').onSnapshot(doc => {
            if (doc.exists) {
                callback(doc.data());
            } else {
                callback({
                    totalHelpers: 0,
                    totalSeekers: 0,
                    activeRequests: 0,
                    completedRequests: 0
                });
            }
        }, error => {
            console.error('Subscription error (analytics): ', error);
            callback(null);
        });
    },

    // Alias used by AdminDashboard
    subscribeToAnalytics: (callback) => {
        return adminService.subscribeToPlatformStats(callback);
    },

    // Compute live stats from actual collections
    computeLiveStats: async () => {
        try {
            // Guard: ensure Firebase Auth has a current user before querying.
            // Without this, Firestore rejects the request with permission-denied
            // when the component mounts immediately after login (auth race condition).
            const { default: auth } = await import('@react-native-firebase/auth');
            const currentUser = auth().currentUser;
            if (!currentUser) {
                return { totalHelpers: 0, totalSeekers: 0, activeRequests: 0, completedRequests: 0 };
            }

            const [usersSnap, requestsSnap] = await Promise.all([
                db.collection(collections.users).get(),
                db.collection(collections.helpRequests).get(),
            ]);
            
            const users = usersSnap.docs.map(d => d.data());
            const requests = requestsSnap.docs.map(d => d.data());
            
            const activeRequests = requests.filter(r => ['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(r.status)).length;
            const completedRequests = requests.filter(r => r.status === 'COMPLETED').length;
            
            return {
                totalHelpers: users.filter(u => u.role && u.role.toLowerCase() === 'helper').length,
                totalSeekers: users.filter(u => u.role && u.role.toLowerCase() === 'seeker').length,
                activeRequests,
                completedRequests,
            };
        } catch (error) {
            console.error('Error computing live stats:', error);
            return { totalHelpers: 0, totalSeekers: 0, activeRequests: 0, completedRequests: 0 };
        }
    },
    
    incrementStat: async (statKey, amount = 1) => {
        try {
            await db.collection(collections.analytics).doc('platform_stats').set({
                [statKey]: firestore.FieldValue.increment(amount),
                updatedAt: Date.now()
            }, { merge: true });
        } catch (error) {
            console.error("Error incrementing stat", error);
        }
    },

    // ─── REQUESTS MANAGEMENT ─────────────────────────────────────────
    subscribeToAllRequests: (callback) => {
        return db.collection(collections.helpRequests)
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
                callback(data);
            }, error => {
                console.error('Admin requests subscription error:', error);
                callback([]);
            });
    },

    updateRequestStatus: async (requestId, status) => {
        try {
            await db.collection(collections.helpRequests).doc(requestId).update({
                status,
                updatedAt: Date.now(),
            });
            await adminService.logActivity('Request Status Updated', `Request ${requestId} → ${status}`, 'request');
        } catch (error) {
            console.error('Error updating request status:', error);
            throw error;
        }
    },

    deleteRequest: async (requestId) => {
        try {
            await db.collection(collections.helpRequests).doc(requestId).delete();
            await adminService.logActivity('Request Deleted', `Request ${requestId} removed`, 'request');
        } catch (error) {
            console.error('Error deleting request:', error);
            throw error;
        }
    },

    // ─── COMPLAINTS ──────────────────────────────────────────────────
    subscribeToComplaints: (callback) => {
        // Guard: do not subscribe until Firebase Auth has a current user.
        // Without this, Firestore rejects the query during app init.
        const auth = require('@react-native-firebase/auth').default;
        if (!auth().currentUser) {
            callback([]);
            return () => {};
        }

        return db.collection(collections.complaints)
            .orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(data);
            }, error => {
                console.error('Complaints subscription error:', error);
                callback([]);
            });
    },

    addComplaint: async (complaint) => {
        try {
            const ref = await db.collection(collections.complaints).add({
                ...complaint,
                status: 'Open',
                createdAt: Date.now(),
            });
            return ref.id;
        } catch (error) {
            console.error('Error adding complaint:', error);
            throw error;
        }
    },

    resolveComplaint: async (complaintId) => {
        try {
            await db.collection(collections.complaints).doc(complaintId).update({
                status: 'Resolved',
                resolvedAt: Date.now(),
            });
            await adminService.logActivity('Complaint Resolved', `Complaint ${complaintId} resolved`, 'complaint');
        } catch (error) {
            console.error('Error resolving complaint:', error);
            throw error;
        }
    },

    updateComplaintStatus: async (complaintId, status) => {
        try {
            await db.collection(collections.complaints).doc(complaintId).update({
                status,
                updatedAt: Date.now(),
            });
        } catch (error) {
            console.error('Error updating complaint:', error);
            throw error;
        }
    },

    deleteComplaint: async (complaintId) => {
        try {
            await db.collection(collections.complaints).doc(complaintId).delete();
        } catch (error) {
            console.error('Error deleting complaint:', error);
            throw error;
        }
    },

    // ─── ACTIVITY LOG ────────────────────────────────────────────────
    logActivity: async (title, body, type = 'system') => {
        try {
            await db.collection(collections.activityLog).add({
                title,
                body,
                type, // 'user', 'request', 'complaint', 'system'
                createdAt: Date.now(),
            });
        } catch (error) {
            console.error('Error logging activity:', error);
        }
    },

    subscribeToActivityLog: (callback, limit = 30) => {
        return db.collection(collections.activityLog)
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(data);
            }, error => {
                console.error('Activity log subscription error:', error);
                callback([]);
            });
    },

    // ─── FEEDBACK / REVIEWS ──────────────────────────────────────────
    subscribeToFeedback: (callback) => {
        return db.collection(collections.reviews)
            .orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(data);
            }, error => {
                console.error('Feedback subscription error:', error);
                callback([]);
            });
    },

    resolveFeedback: async (feedbackId) => {
        try {
            await db.collection(collections.reviews).doc(feedbackId).update({
                resolved: true,
                resolvedAt: Date.now(),
            });
        } catch (error) {
            console.error('Error resolving feedback:', error);
            throw error;
        }
    },

    // ─── NOTIFICATIONS ───────────────────────────────────────────────
    subscribeToNotifications: (callback) => {
        // Auth guard: prevent subscription before Firebase Auth token is ready.
        // Without this, isAdmin() in the security rule fails on initial mount,
        // resulting in [firestore/permission-denied] for the admin list query.
        const auth = require('@react-native-firebase/auth').default;
        if (!auth().currentUser) {
            callback([]);
            return () => {};
        }

        return db.collection(collections.notifications)
            .orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(data);
            }, error => {
                console.error('Notifications subscription error:', error);
                callback([]);
            });
    },

    sendNotification: async (notification) => {
        try {
            const ref = await db.collection(collections.notifications).add({
                ...notification,
                status: 'SENT',
                createdAt: Date.now(),
            });
            await adminService.logActivity('Notification Sent', notification.title, 'system');
            return ref.id;
        } catch (error) {
            console.error('Error sending notification:', error);
            throw error;
        }
    },

    deleteNotification: async (notificationId) => {
        try {
            await db.collection(collections.notifications).doc(notificationId).delete();
        } catch (error) {
            console.error('Error deleting notification:', error);
            throw error;
        }
    },

    // ─── CATEGORIES ──────────────────────────────────────────────────
    subscribeToCategories: (callback) => {
        return db.collection(collections.categories)
            .orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(data);
            }, error => {
                console.error('Categories subscription error:', error);
                callback([]);
            });
    },

    addCategory: async (category) => {
        try {
            const ref = await db.collection(collections.categories).add({
                ...category,
                active: true,
                createdAt: Date.now(),
            });
            await adminService.logActivity('Category Added', category.name, 'system');
            return ref.id;
        } catch (error) {
            console.error('Error adding category:', error);
            throw error;
        }
    },

    updateCategory: async (categoryId, data) => {
        try {
            await db.collection(collections.categories).doc(categoryId).update({
                ...data,
                updatedAt: Date.now(),
            });
        } catch (error) {
            console.error('Error updating category:', error);
            throw error;
        }
    },

    deleteCategory: async (categoryId) => {
        try {
            await db.collection(collections.categories).doc(categoryId).delete();
            await adminService.logActivity('Category Deleted', `Category ${categoryId} removed`, 'system');
        } catch (error) {
            console.error('Error deleting category:', error);
            throw error;
        }
    },

    // ─── USER MANAGEMENT ─────────────────────────────────────────────
    disableUser: async (userId) => {
        try {
            await db.collection(collections.users).doc(userId).update({
                disabled: true,
                updatedAt: Date.now(),
            });
            await adminService.logActivity('User Disabled', `User ${userId} disabled`, 'user');
        } catch (error) {
            console.error('Error disabling user:', error);
            throw error;
        }
    },

    enableUser: async (userId) => {
        try {
            await db.collection(collections.users).doc(userId).update({
                disabled: false,
                updatedAt: Date.now(),
            });
            await adminService.logActivity('User Enabled', `User ${userId} enabled`, 'user');
        } catch (error) {
            console.error('Error enabling user:', error);
            throw error;
        }
    },

    deleteUserData: async (userId) => {
        try {
            await db.collection(collections.users).doc(userId).delete();
            await adminService.logActivity('User Deleted', `User ${userId} data removed`, 'user');
        } catch (error) {
            console.error('Error deleting user data:', error);
            throw error;
        }
    },

    // ─── CATEGORY STATS FROM REQUESTS ────────────────────────────────
    subscribeToCategoryStats: (callback) => {
        return db.collection(collections.helpRequests)
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const stats = {};
                snapshot.docs.forEach(doc => {
                    const data = doc.data();
                    const cat = data.category || 'Other';
                    if (!stats[cat]) stats[cat] = { total: 0, active: 0, completed: 0 };
                    stats[cat].total++;
                    if (['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(data.status)) {
                        stats[cat].active++;
                    }
                    if (data.status === 'COMPLETED') {
                        stats[cat].completed++;
                    }
                });
                callback(stats);
            }, error => {
                console.error('Category stats error:', error);
                callback({});
            });
    },

    // ─── SECURITY LOGS ───────────────────────────────────────────────
    /**
     * Write a security event to Firestore.
     * @param {string} event  - Short event label, e.g. 'LOGIN_SUCCESS'
     * @param {string} detail - Human-readable description
     * @param {'success'|'warning'|'danger'|'info'} severity
     * @param {string|null} uid - Firebase UID of affected user (optional)
     */
    logSecurityEvent: async (event, detail, severity = 'info', uid = null) => {
        try {
            const auth = require('@react-native-firebase/auth').default;
            const currentUser = auth().currentUser;
            await db.collection(collections.securityLogs).add({
                event,
                detail,
                severity,       // 'success' | 'warning' | 'danger' | 'info'
                uid: uid || currentUser?.uid || null,
                email: currentUser?.email || null,
                createdAt: Date.now(),
            });
        } catch (error) {
            console.error('Error writing security log:', error);
        }
    },

    subscribeToSecurityLogs: (callback, limit = 50) => {
        const auth = require('@react-native-firebase/auth').default;
        if (!auth().currentUser) {
            callback([]);
            return () => {};
        }
        return db.collection(collections.securityLogs)
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(data);
            }, error => {
                console.error('Security logs subscription error:', error);
                callback([]);
            });
    },

    clearSecurityLogs: async () => {
        try {
            const snapshot = await db.collection(collections.securityLogs).get();
            const batch = db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
            await adminService.logActivity('Security Logs Cleared', 'All security logs deleted by admin', 'system');
        } catch (error) {
            console.error('Error clearing security logs:', error);
            throw error;
        }
    },
};
