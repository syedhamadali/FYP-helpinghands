import { db, collections } from '../firebase/firebaseConfig';
import firestore from '@react-native-firebase/firestore';

export const reviewService = {
    createReview: async (review) => {
        const reviewRef = db.collection(collections.reviews).doc();
        
        // Use a transaction since we are also updating average rating on the user
        try {
            await db.runTransaction(async (transaction) => {
                if (!review.targetUserId) throw new Error('Missing targetUserId');
                
                const userRef = db.collection(collections.users).doc(review.targetUserId);
                const userDoc = await transaction.get(userRef);
                
                let newTotalReviews = 1;
                let newRating = review.rating || 0;
                
                if (userDoc.exists) {
                    const userData = userDoc.data();
                    const totalReviews = userData.totalReviews || 0;
                    const oldRating = userData.rating || 0;
                    
                    newTotalReviews = totalReviews + 1;
                    // Running moving average calculation
                    newRating = ((oldRating * totalReviews) + (review.rating || 0)) / newTotalReviews;
                    
                    transaction.update(userRef, {
                        rating: Number(newRating.toFixed(2)),
                        totalReviews: newTotalReviews,
                        updatedAt: Date.now()
                    });
                }
                
                // Add the review document itself
                transaction.set(reviewRef, {
                    ...review,
                    id: reviewRef.id,
                    createdAt: Date.now(),
                });
            });
        } catch (error) {
            console.error('Transaction failed: ', error);
            throw error;
        }

        return reviewRef.id;
    },

    getReviewsForUser: async (userId) => {
        const snapshot = await db.collection(collections.reviews)
            .where('targetUserId', '==', userId)
            .orderBy('createdAt', 'desc')
            .get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },
    
    subscribeToUserReviews: (userId, callback) => {
        const query = db.collection(collections.reviews).where('targetUserId', '==', userId);
        return query.orderBy('createdAt', 'desc').onSnapshot(snapshot => {
            if (!snapshot) return;
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(data);
        }, error => {
            console.error('Subscription error (reviews): ', error);
            callback([]);
        });
    }
};
