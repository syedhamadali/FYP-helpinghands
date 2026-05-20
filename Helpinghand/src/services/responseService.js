import { db, collections } from '../firebase/firebaseConfig';

export const responseService = {
    createResponse: async (response) => {
        return await db.collection(collections.responses).doc(response.id).set({
            ...response,
            createdAt: response.createdAt || Date.now(),
        });
    },

    getResponsesForRequest: async (requestId) => {
        const snapshot = await db
            .collection(collections.responses)
            .where('requestId', '==', requestId)
            .orderBy('createdAt', 'desc')
            .get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },
    
    subscribeToResponsesForRequest: (requestId, callback) => {
        const query = db.collection(collections.responses).where('requestId', '==', requestId);
        return query.orderBy('createdAt', 'desc').onSnapshot(snapshot => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(data);
        }, error => {
            console.error('Subscription error (responses): ', error);
            callback([]);
        });
    },

    updateResponseStatus: async (responseId, status) => {
        return await db.collection(collections.responses).doc(responseId).update({ status, updatedAt: Date.now() });
    },
};
