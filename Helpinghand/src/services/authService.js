import { firebaseAuth } from '../firebase/firebaseConfig';

export const authService = {
    signUp: async (email, pass) => {
        return await firebaseAuth.createUserWithEmailAndPassword(email, pass);
    },

    signIn: async (email, pass) => {
        return await firebaseAuth.signInWithEmailAndPassword(email, pass);
    },

    signOut: async () => {
        return await firebaseAuth.signOut();
    },

    resetPassword: async (email) => {
        return await firebaseAuth.sendPasswordResetEmail(email);
    },

    getCurrentUser: () => {
        return firebaseAuth.currentUser;
    },

    onAuthStateChanged: (callback) => {
        return firebaseAuth.onAuthStateChanged(callback);
    },
};

