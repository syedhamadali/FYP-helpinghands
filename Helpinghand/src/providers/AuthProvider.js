import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let unsubscribe = null;
        const initAuth = async () => {
            try {
                const auth = require('@react-native-firebase/auth').default;
                const { userService } = require('../services/userService');

                unsubscribe = auth().onAuthStateChanged(async (firebaseUser) => {
                    setUser(firebaseUser);
                    
                    if (firebaseUser) {
                        try {
                            let userProfile = await userService.getUser(firebaseUser.uid);

                            // Read any role the user pre-selected on the Welcome screen.
                            const pendingRole = await AsyncStorage.getItem('@selectedRole');

                            if (!userProfile) {
                                const defaultProfile = {
                                    id: firebaseUser.uid,
                                    name: firebaseUser.displayName || 'New User',
                                    email: firebaseUser.email,
                                    role: pendingRole || 'user',
                                    createdAt: Date.now(),
                                };
                                await userService.createUser(defaultProfile);
                                userProfile = defaultProfile;
                            } else if ((userProfile.role === 'user' || !userProfile.role) && pendingRole) {
                                // Existing profile has no proper role — apply the pre-selected one.
                                await userService.updateUser(firebaseUser.uid, { role: pendingRole, updatedAt: Date.now() });
                                userProfile = { ...userProfile, role: pendingRole };
                            }

                            // Clear the pending role now that it has been consumed.
                            if (pendingRole) {
                                await AsyncStorage.removeItem('@selectedRole');
                            }

                            setProfile(userProfile);
                        } catch (profileError) {
                            console.warn('Error loading profile:', profileError);
                            setProfile({
                                id: firebaseUser.uid,
                                name: firebaseUser.displayName || 'User',
                                email: firebaseUser.email,
                                role: 'user',
                            });
                        }
                    } else {
                        setProfile(null);
                    }
                    setLoading(false); // Set loading to false only after profile is handled
                });
            } catch (error) {
                console.warn('Firebase Auth initialization error:', error);
                setUser(null);
                setProfile(null);
                setLoading(false);
            }
        };

        initAuth();

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, []);

    const refreshProfile = async () => {
        if (user) {
            try {
                const { userService } = require('../services/userService');
                const userProfile = await userService.getUser(user.uid);
                setProfile(userProfile);
            } catch (error) {
                console.warn('Error refreshing profile:', error);
            }
        }
    };

    const signOut = async () => {
        try {
            const auth = require('@react-native-firebase/auth').default;
            const currentUser = auth().currentUser;
            // Log the sign-out event before clearing state
            if (currentUser) {
                const { adminService } = require('../services/adminService');
                await adminService.logSecurityEvent(
                    'LOGOUT',
                    `User signed out: ${currentUser.email || currentUser.uid}`,
                    'info',
                    currentUser.uid,
                ).catch(() => {});
            }
            await auth().signOut();
        } catch (error) {
            // Swallow – may fail for mock sessions that have no real Firebase token.
            console.warn('Firebase signOut error (safe to ignore for mock sessions):', error);
        } finally {
            // Always clear local state so the app navigates back to Auth,
            // even when the admin was logged in via mockAdminLogin.
            setUser(null);
            setProfile(null);
        }
    };

    const mockAdminLogin = async () => {
        const mockFirebaseUser = { uid: 'admin-mock-uid', email: 'adminhelpinghand@gmail.com', displayName: 'Administrator' };
        const mockProfile = { id: 'admin-mock-uid', name: 'Administrator', email: 'adminhelpinghand@gmail.com', role: 'admin' };
        setUser(mockFirebaseUser);
        setProfile(mockProfile);
    };

    return (
        <AuthContext.Provider value={{ user, profile, loading, signOut, logout: signOut, refreshProfile, mockAdminLogin }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
