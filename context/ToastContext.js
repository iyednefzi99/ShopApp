import React, { createContext, useContext } from 'react';
import { useToast } from '../utils/Toast';
import { useUser } from './UserContext';

const ToastContext = createContext();

export function ToastProvider({ children }) {
    const toast = useToast();
    const { settings } = useUser();

    const showSuccess = (message) => {
        if (settings.notifications) {
            toast.showToast(message, 'success', 2500);
        }
    };
    const showError = (message) => {
        if (settings.notifications) {
            toast.showToast(message, 'error', 3000);
        }
    };
    const showWarning = (message) => {
        if (settings.notifications) {
            toast.showToast(message, 'warning', 2500);
        }
    };
    const showInfo = (message) => {
        if (settings.notifications) {
            toast.showToast(message, 'info', 2500);
        }
    };

    return (
        <ToastContext.Provider
            value={{
                showSuccess,
                showError,
                showWarning,
                showInfo,
                ...toast,
            }}
        >
            {children}
        </ToastContext.Provider>
    );
}

export const useToastNotification = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToastNotification must be used within ToastProvider');
    }
    return context;
};
