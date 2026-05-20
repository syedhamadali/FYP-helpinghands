// Firebase Web SDK — connects to the SAME project as the mobile app
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA0yL0E_dUHlRfoplXg9pqBE6eOIGQeh4s",
  authDomain: "helping-hand-c8e3a.firebaseapp.com",
  projectId: "helping-hand-c8e3a",
  storageBucket: "helping-hand-c8e3a.firebasestorage.app",
  messagingSenderId: "730843177186",
  appId: "1:730843177186:web:7601518e85f9a6ed8d7ebb",
  measurementId: "G-MMPDBJEFNT"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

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
