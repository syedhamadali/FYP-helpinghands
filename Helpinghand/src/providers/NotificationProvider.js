import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (user) {
            try {
                const { notificationService } = require('../services/notificationService');
                const unsubscribe = notificationService.getNotificationsForUser(user.uid, (data) => {
                    setNotifications(data);
                });
                return unsubscribe;
            } catch (error) {
                console.warn('Error subscribing to notifications:', error);
            }
        }
    }, [user]);

    return (
        <NotificationContext.Provider value={{ notifications }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => useContext(NotificationContext);
