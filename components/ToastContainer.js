/**
 * 🔔 ToastContainer - Conteneur des notifications toast
 * Affiche les notifications toast en haut de l'écran
 * Supporte plusieurs toasts simultanés avec espacement
 */

import React from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { getToastStyles, getToastIcon } from '../utils/Toast';

// Dimensions de l'écran pour le positionnement
const { height } = Dimensions.get('window');

/**
 * Composant conteneur pour afficher les notifications toast
 * @param {Array} toasts - Liste des toasts actifs
 * @param {Function} removeToast - Fonction pour supprimer un toast
 */
export default function ToastContainer({ toasts, removeToast }) {
    // Ne rien afficher si pas de toasts
    if (!toasts || toasts.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            {toasts.map((toast, index) => (
                <Animated.View
                    key={toast.id}
                    style={[
                        getToastStyles(toast.type),
                        {
                            // Espacement vertical entre les toasts (5px)
                            marginTop: index * 5,
                        },
                    ]}
                >
                    {/* Icône du toast selon le type */}
                    <Text style={styles.icon}>{getToastIcon(toast.type)}</Text>

                    {/* Message du toast */}
                    <Text style={styles.message}>{toast.message}</Text>
                </Animated.View>
            ))}
        </View>
    );
}

// ============================================
// STYLES DU CONTENEUR
// ============================================
const styles = StyleSheet.create({
    container: {
        position: 'absolute',    // Position absolue en haut
        top: 40,                 // 40px du haut
        left: 12,                // Marge gauche
        right: 12,               // Marge droite
        zIndex: 9999,           // Au-dessus de tout
    },
    icon: {
        marginRight: 6,         // Espace entre icône et texte
        fontSize: 16,           // Taille de l'icône
    },
    message: {
        flex: 1,                // Prendre tout l'espace disponible
        color: '#fff',          // Texte blanc
        fontSize: 12,           // Petite taille
        fontWeight: '500',      // Semi-gras
    },
});
