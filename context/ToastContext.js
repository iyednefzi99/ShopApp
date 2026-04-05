/**
 * 🔔 ToastContext - Gestion des notifications toast
 * Fournit un système de notifications élégantes pour toute l'application
 * Supporte 4 types: success, error, warning, info avec durées personnalisées
 */

import React, { createContext, useContext } from 'react';
import { useToast } from '../utils/Toast';
import { useUser } from './UserContext';

// Créer le contexte des notifications toast
const ToastContext = createContext();

export function ToastProvider({ children }) {
    // ============================================
    // UTILISATION DU HOOK TOAST
    // ============================================
    const toast = useToast(); // Hook utilitaire pour gérer les toasts
    const { settings } = useUser(); // Récupérer les paramètres utilisateur

    // ============================================
    // FONCTIONS DE CONVENANCE
    // ============================================
    // Chaque fonction appelle showToast seulement si les notifications sont activées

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
                showSuccess,    // ✅ Toast vert
                showError,      // ❌ Toast rouge
                showWarning,    // ⚠️ Toast jaune
                showInfo,       // ℹ️ Toast bleu
                ...toast,       // showToast, removeToast, toasts
            }}
        >
            {children}
        </ToastContext.Provider>
    );
}

/**
 * Hook pour accéder aux notifications toast
 * @returns {Object} Fonctions showSuccess, showError, showWarning, showInfo, etc.
 */
export const useToastNotification = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToastNotification must be used within ToastProvider');
    }
    return context;
};
