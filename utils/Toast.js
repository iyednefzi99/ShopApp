/**
 * 🔔 Utilitaires pour les notifications Toast
 * Hook et fonctions utilitaires pour afficher des notifications élégantes
 * Supporte 4 types: success, error, warning, info
 */

import { useState, useCallback } from 'react';

/**
 * Hook personnalisé pour gérer les notifications toast
 * @returns {Object} { showToast, removeToast, toasts }
 */
export const useToast = () => {
    // État des toasts actifs
    const [toasts, setToasts] = useState([]);

    /**
     * Afficher une notification toast
     * @param {string} message - Message à afficher
     * @param {string} type - Type de toast ('success', 'error', 'warning', 'info')
     * @param {number} duration - Durée en ms (0 = permanent)
     * @returns {number} ID du toast créé
     */
    const showToast = useCallback((message, type = 'info', duration = 3000) => {
        // Générer un ID unique
        const id = Date.now();
        const toast = { id, message, type };

        // Ajouter le toast à la liste
        setToasts(prev => [...prev, toast]);

        // Supprimer automatiquement après la durée
        if (duration > 0) {
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, duration);
        }

        return id;
    }, []);

    /**
     * Supprimer manuellement un toast
     * @param {number} id - ID du toast à supprimer
     */
    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return { showToast, removeToast, toasts };
};

/**
 * Obtenir les styles CSS pour un type de toast
 * @param {string} type - Type de toast
 * @returns {Object} Styles React Native
 */
export const getToastStyles = (type) => {
    // Styles de base communs à tous les toasts
    const baseStyle = {
        padding: 8,
        borderRadius: 6,           // Coins arrondis
        marginVertical: 2,         // Marge verticale
        flexDirection: 'row',      // Disposition horizontale
        alignItems: 'center',      // Centrage vertical
        paddingHorizontal: 10,     // Padding horizontal
        paddingVertical: 8,        // Padding vertical
    };

    // Styles spécifiques par type
    const styles = {
        success: {
            ...baseStyle,
            backgroundColor: '#10B981',  // Vert
            borderLeftWidth: 4,          // Bordure gauche
            borderLeftColor: '#059669',  // Vert foncé
        },
        error: {
            ...baseStyle,
            backgroundColor: '#EF4444',  // Rouge
            borderLeftWidth: 4,
            borderLeftColor: '#DC2626',  // Rouge foncé
        },
        warning: {
            ...baseStyle,
            backgroundColor: '#F59E0B',  // Jaune
            borderLeftWidth: 4,
            borderLeftColor: '#D97706',  // Jaune foncé
        },
        info: {
            ...baseStyle,
            backgroundColor: '#3B82F6',  // Bleu
            borderLeftWidth: 4,
            borderLeftColor: '#1D4ED8',  // Bleu foncé
        },
    };

    // Retourner le style demandé ou info par défaut
    return styles[type] || styles.info;
};

/**
 * Obtenir l'icône emoji pour un type de toast
 * @param {string} type - Type de toast
 * @returns {string} Emoji correspondant
 */
export const getToastIcon = (type) => {
    const icons = {
        success: '✅',  // Coche verte
        error: '❌',    // Croix rouge
        warning: '⚠️',  // Triangle jaune
        info: 'ℹ️',     // i bleu
    };
    return icons[type] || icons.info;
};
