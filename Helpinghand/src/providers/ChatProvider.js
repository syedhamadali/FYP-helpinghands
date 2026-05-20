import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);

    const loadChat = (requestId) => {
        try {
            const { chatService } = require('../services/chatService');
            return chatService.subscribeToMessages(requestId, (newMessages) => {
                setMessages(newMessages);
            });
        } catch (error) {
            console.warn('Error loading chat:', error);
            return () => {};
        }
    };

    return (
        <ChatContext.Provider value={{ activeChat, setActiveChat, messages, loadChat }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
