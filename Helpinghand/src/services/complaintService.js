import { db, collections } from '../firebase/firebaseConfig';

export const complaintService = {
    createComplaint: async (complaint) => {
        const docRef = db.collection(collections.complaints).doc();
        await docRef.set({
            ...complaint,
            id: docRef.id,
            status: complaint.status || 'Pending',
            createdAt: Date.now(),
        });
        return docRef.id;
    },

    getComplaints: async (status) => {
        let query = db.collection(collections.complaints);
        if (status) {
            query = query.where('status', '==', status);
        }
        const snapshot = await query.orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },
    
    subscribeToComplaints: (status, callback) => {
        let query = db.collection(collections.complaints);
        if (status) {
            query = query.where('status', '==', status);
        }
        return query.orderBy('createdAt', 'desc').onSnapshot(snapshot => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(data);
        }, error => {
            console.error('Subscription error (complaints): ', error);
            callback([]);
        });
    },
    
    updateComplaintStatus: async (complaintId, status) => {
        return await db.collection(collections.complaints).doc(complaintId).update({ status, updatedAt: Date.now() });
    }
};
