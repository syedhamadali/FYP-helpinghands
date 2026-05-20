import firestore from '@react-native-firebase/firestore';
import { db, collections } from '../firebase/firebaseConfig';

export const chatService = {
    sendMessage: async (message) => {
        const { id, ...messageData } = message;
        if (!messageData.requestId) throw new Error('Cannot send message: Missing requestId');
        
        const cleanData = {};
        Object.keys(messageData).forEach(key => {
            if (messageData[key] !== undefined) cleanData[key] = messageData[key];
        });

        return await db.collection(collections.chats).add({
            ...cleanData,
            timestamp: Date.now(),
            serverTimestamp: firestore.FieldValue.serverTimestamp(),
        });
    },

    subscribeToMessages: (requestId, onUpdate) => {
        if (!requestId) {
            console.warn('subscribeToMessages called without requestId');
            return () => {};
        }
        console.log('Subscribing to messages for request:', requestId);
        return db
            .collection(collections.chats)
            .where('requestId', '==', requestId)
            .onSnapshot(
                snapshot => {
                    if (!snapshot) return;
                    console.log(`Received ${snapshot.docs.length} messages for ${requestId}`);
                    const messages = snapshot.docs
                        .map(doc => ({ id: doc.id, ...doc.data() }))
                        .sort((a, b) => {
                            const timeA = a.serverTimestamp?.toMillis?.() || a.timestamp || 0;
                            const timeB = b.serverTimestamp?.toMillis?.() || b.timestamp || 0;
                            return timeA - timeB;
                        });
                    onUpdate(messages);
                },
                error => {
                    console.error('Chat subscription error:', error);
                    onUpdate([]);
                }
            );
    },
};
