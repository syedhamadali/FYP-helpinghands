import { db, collections } from '../firebase/firebaseConfig';

export const userService = {
    createUser: async (user) => {
        return await db.collection(collections.users).doc(user.id).set({
            ...user,
            createdAt: user.createdAt || Date.now(),
        });
    },

    getUser: async (userId) => {
        const doc = await db.collection(collections.users).doc(userId).get();
        return doc.exists ? { id: doc.id, ...doc.data() } : null;
    },

    updateUser: async (userId, data) => {
        return await db.collection(collections.users).doc(userId).set({ ...data, updatedAt: Date.now() }, { merge: true });
    },

    subscribeToUser: (userId, callback) => {
        return db.collection(collections.users).doc(userId).onSnapshot(doc => {
            if (doc.exists) {
                callback({ id: doc.id, ...doc.data() });
            } else {
                callback(null);
            }
        }, error => {
            console.error('Subscription error (user): ', error);
            callback(null);
        });
    },

    getUsersByRole: async (role) => {
        const query = db.collection(collections.users).where('role', '==', role);
        const snapshot = await query.orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    subscribeToUsersByRole: (role, callback) => {
        const query = db.collection(collections.users).where('role', '==', role);
        return query.orderBy('createdAt', 'desc').onSnapshot(snapshot => {
            if (!snapshot) return;
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(data);
        }, error => {
            console.error('Subscription error (users by role): ', error);
            callback([]);
        });
    },

    deleteUser: async (userId) => {
        return await db.collection(collections.users).doc(userId).delete();
    },

    deleteUserAccount: async () => {
        const auth = require('@react-native-firebase/auth').default;
        const user = auth().currentUser;
        if (user) {
            await db.collection(collections.users).doc(user.uid).delete();
            await user.delete();
        }
    },

    /**
     * Look up a Firestore profile by email address.
     * Returns the first matching profile or null.
     */
    getUserByEmail: async (email) => {
        try {
            const snap = await db.collection(collections.users)
                .where('email', '==', email.trim().toLowerCase())
                .limit(1)
                .get();
            if (snap.empty) return null;
            const doc = snap.docs[0];
            return { id: doc.id, ...doc.data() };
        } catch (error) {
            console.error('getUserByEmail error:', error);
            return null;
        }
    },
};
