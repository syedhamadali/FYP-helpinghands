import React, { createContext, useContext, useState } from 'react';

const RequestContext = createContext();

export const RequestProvider = ({ children }) => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchRequests = async (status) => {
        setLoading(true);
        try {
            const { helpRequestService } = require('../services/helpRequestService');
            const data = await helpRequestService.getHelpRequests(status);
            setRequests(data);
        } catch (error) {
            console.warn('Error fetching requests:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <RequestContext.Provider value={{ requests, loading, fetchRequests }}>
            {children}
        </RequestContext.Provider>
    );
};

export const useRequests = () => useContext(RequestContext);
