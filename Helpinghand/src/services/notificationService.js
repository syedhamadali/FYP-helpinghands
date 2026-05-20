import { db, collections } from '../firebase/firebaseConfig';

export const notificationService = {
    getNotificationsForUser: (userId, onUpdate) => {
        return db
            .collection(collections.notifications)
            .where('userId', '==', userId)
            .onSnapshot(snapshot => {
                if (!snapshot) return;
                const notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                
                // Sort client-side to avoid needing a composite index
                const sortedNotifications = notifications.sort((a, b) => {
                    const timeA = a.createdAt?.seconds || 0;
                    const timeB = b.createdAt?.seconds || 0;
                    return timeB - timeA; // Descending order
                });

                onUpdate(sortedNotifications);
            }, error => {
                console.error('Notification query error:', error);
            });
    },

    markNotificationAsRead: async (notificationId) => {
        return await db.collection(collections.notifications).doc(notificationId).update({ isRead: true });
    },
};
