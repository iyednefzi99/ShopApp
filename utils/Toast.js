import { useState, useCallback } from 'react';

export const useToast = () => {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'info', duration = 3000) => {
        const id = Date.now();
        const toast = { id, message, type };

        setToasts(prev => [...prev, toast]);

        if (duration > 0) {
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, duration);
        }

        return id;
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return { showToast, removeToast, toasts };
};

export const getToastStyles = (type) => {
    const baseStyle = {
        padding: 8,
        borderRadius: 6,
        marginVertical: 2,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 8,
    };

    const styles = {
        success: {
            ...baseStyle,
            backgroundColor: '#10B981',
            borderLeftWidth: 4,
            borderLeftColor: '#059669',
        },
        error: {
            ...baseStyle,
            backgroundColor: '#EF4444',
            borderLeftWidth: 4,
            borderLeftColor: '#DC2626',
        },
        warning: {
            ...baseStyle,
            backgroundColor: '#F59E0B',
            borderLeftWidth: 4,
            borderLeftColor: '#D97706',
        },
        info: {
            ...baseStyle,
            backgroundColor: '#3B82F6',
            borderLeftWidth: 4,
            borderLeftColor: '#1D4ED8',
        },
    };

    return styles[type] || styles.info;
};

export const getToastIcon = (type) => {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️',
    };
    return icons[type] || icons.info;
};
