import { useState, useCallback } from 'react';

// Date.now() collides when two toasts fire in the same millisecond (e.g. the
// "added to cart" + "direction panier" pair), which breaks removal by id.
let nextToastId = 0;

export const useToast = () => {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'info', duration = 3000) => {
        const id = ++nextToastId;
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
        borderRadius: 12,
        marginVertical: 4,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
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

// Ionicons name per toast type — rendered by ToastContainer.
export const getToastIcon = (type) => {
    const icons = {
        success: 'checkmark-circle',
        error: 'close-circle',
        warning: 'warning',
        info: 'information-circle',
    };
    return icons[type] || icons.info;
};
