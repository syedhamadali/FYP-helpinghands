import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export const db = firestore();
export const firebaseAuth = auth();


export const collections = {
    users: 'users',
    helpRequests: 'helpRequests',
    responses: 'responses',
    chats: 'chats',
    notifications: 'notifications',
    reviews: 'reviews',
    complaints: 'complaints',
    analytics: 'analytics',
    activityLog: 'activityLog',
    categories: 'categories',
    securityLogs: 'securityLogs',
};
