import { db, collections } from '../firebase/firebaseConfig';

export const helpRequestService = {
    createHelpRequest: async (request) => {
        return await db.collection(collections.helpRequests).doc(request.id).set({
            ...request,
            createdAt: request.createdAt || Date.now(),
        });
    },

    getHelpRequests: async (status) => {
        let query = db.collection(collections.helpRequests);
        if (status) {
            query = query.where('status', '==', status);
        }
        const snapshot = await query.get();
        let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        return data;
    },

    getHelpRequestById: async (requestId) => {
        const doc = await db.collection(collections.helpRequests).doc(requestId).get();
        return doc.exists ? { id: doc.id, ...doc.data() } : null;
    },

    subscribeToHelpRequests: (status, callback) => {
        let query = db.collection(collections.helpRequests);
        if (status) {
            query = query.where('status', '==', status);
        }
        return query.onSnapshot(snapshot => {
            if (!snapshot) return;
            let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            callback(data);
        }, error => {
            console.error('Subscription error (help requests): ', error);
            callback([]);
        });
    },
    subscribeToHelpRequest: (requestId, callback) => {
        return db.collection(collections.helpRequests).doc(requestId).onSnapshot(doc => {
            if (doc.exists) {
                callback({ id: doc.id, ...doc.data() });
            } else {
                callback(null);
            }
        }, error => {
            console.error('Subscription error (single request): ', error);
            callback(null);
        });
    },

    updateHelpRequestStatus: async (requestId, status) => {
        if (!requestId) throw new Error('Missing requestId in updateHelpRequestStatus');
        const docRef = db.collection(collections.helpRequests).doc(requestId);
        const doc = await docRef.get();
        if (!doc.exists) throw new Error('Document not found');
        return await docRef.update({ 
            status, 
            updatedAt: Date.now() 
        });
    },

    updateHelpRequest: async (requestId, data) => {
        if (!requestId) throw new Error('Missing requestId in updateHelpRequest');
        const docRef = db.collection(collections.helpRequests).doc(requestId);
        const doc = await docRef.get();
        if (!doc.exists) throw new Error('Document not found');
        const cleanData = {};
        Object.keys(data).forEach(key => {
            if (data[key] !== undefined) cleanData[key] = data[key];
        });
        return await docRef.update({ 
            ...cleanData, 
            updatedAt: Date.now() 
        });
    },

    subscribeToUserRequests: (userId, callback, isHelper = false) => {
        const roleField = isHelper ? 'helperId' : 'seekerId';
        const query = db.collection(collections.helpRequests)
            .where(roleField, '==', userId)
            .orderBy('createdAt', 'desc');
        return query.onSnapshot(snapshot => {
            if (!snapshot) return;
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(data);
        }, error => {
            console.error('Subscription error (user requests): ', error);
            callback([]);
        });
    },

    /**
     * Subscribe to per-category request counts for a seeker.
     * Returns an object like { Food: { total: 3, active: 1 }, Shelter: { total: 2, active: 0 }, ... }
     */
    subscribeToCategoryRequests: (seekerId, callback) => {
        return db.collection(collections.helpRequests)
            .where('seekerId', '==', seekerId)
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const counts = {};
                snapshot.docs.forEach(doc => {
                    const data = doc.data();
                    const cat = data.category || 'Other';
                    if (!counts[cat]) counts[cat] = { total: 0, active: 0 };
                    counts[cat].total++;
                    if (['PENDING', 'IN_PROGRESS'].includes(data.status)) {
                        counts[cat].active++;
                    }
                });
                callback(counts);
            }, error => {
                console.error('Category subscription error:', error);
                callback({});
            });
    },

    /**
     * Subscribe to a seeker's most recent requests to build an activity feed.
     * Returns all requests ordered by updatedAt (or createdAt) desc.
     */
    subscribeToRecentActivity: (seekerId, callback) => {
        return db.collection(collections.helpRequests)
            .where('seekerId', '==', seekerId)
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
                data = data.slice(0, 10);
                callback(data);
            }, error => {
                console.error('Recent activity subscription error:', error);
                callback([]);
            });
    },
};
