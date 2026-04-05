/**
 * 🎨 ThemeContext - Gestion du thème sombre/clair
 * Fournit un système de thème dynamique pour toute l'application
 * Permet de basculer entre mode clair et sombre
 * 
 * ✅ PERSISTANCE: Le choix du thème est sauvegardé en AsyncStorage
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

// Try to import AsyncStorage if available, otherwise use fallback
let AsyncStorage = null;
try {
    AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
    // AsyncStorage not installed - use in-memory fallback
    AsyncStorage = {
        getItem: async (key) => {
            if (!AsyncStorage._data) AsyncStorage._data = {};
            return AsyncStorage._data[key] || null;
        },
        setItem: async (key, value) => {
            if (!AsyncStorage._data) AsyncStorage._data = {};
            AsyncStorage._data[key] = value;
        },
        removeItem: async (key) => {
            if (!AsyncStorage._data) AsyncStorage._data = {};
            delete AsyncStorage._data[key];
        },
        _data: {},
    };
}

// Créer le contexte du thème
const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    // ============================================
    // ÉTAT DU THÈME
    // ============================================
    const [isDarkMode, setIsDarkMode] = useState(false); // false = mode clair, true = mode sombre
    const [loading, setLoading] = useState(true);

    // ============================================
    // DÉFINITION DES THÈMES
    // ============================================

    // Couleurs du thème clair
    const lightTheme = {
        background: '#F5F5F5',    // Fond principal
        surface: '#FFFFFF',       // Surface des cartes
        primary: '#6366F1',       // Couleur principale (violet)
        accent: '#EC4899',        // Couleur d'accent (rose)
        success: '#10B981',       // Couleur succès (vert)
        error: '#EF4444',         // Couleur erreur (rouge)
        warning: '#F59E0B',       // Couleur avertissement (jaune)
        text: '#1F2937',          // Texte principal
        textMuted: '#6B7280',     // Texte atténué
        border: '#E5E7EB',        // Bordures
        gradientPrimary: ['#6366F1', '#8B5CF6'], // Dégradé principal
        shadowColor: '#000000',   // Couleur des ombres
    };

    // Couleurs du thème sombre
    const darkTheme = {
        background: '#0F172A',    // Fond sombre principal
        surface: '#1E293B',       // Surface des cartes sombres
        primary: '#818CF8',       // Violet clair pour sombre
        accent: '#F472B6',        // Rose clair pour sombre
        success: '#34D399',       // Vert clair pour sombre
        error: '#F87171',
        warning: '#FBBF24',
        text: '#F1F5F9',
        textMuted: '#94A3B8',
        border: '#334155',
        gradientPrimary: ['#818CF8', '#A78BFA'],
        shadowColor: '#000000',
    };

    const currentTheme = isDarkMode ? darkTheme : lightTheme;

    // ============================================
    // CHARGER THEME AU DÉMARRAGE
    // ============================================
    useEffect(() => {
        loadThemePreference();
    }, []);

    const loadThemePreference = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem('appTheme');
            if (savedTheme) {
                setIsDarkMode(JSON.parse(savedTheme));
            }
        } catch (error) {
            console.log('Erreur chargement thème:', error);
        } finally {
            setLoading(false);
        }
    };

    // ============================================
    // BASCULER THÈME + SAUVEGARDER
    // ============================================
    const toggleTheme = async () => {
        try {
            const newMode = !isDarkMode;
            setIsDarkMode(newMode);
            await AsyncStorage.setItem('appTheme', JSON.stringify(newMode));
        } catch (error) {
            console.log('Erreur sauvegarde thème:', error);
        }
    };

    // Ne pas afficher les écrans tant que le thème ne charge pas
    if (loading) {
        return <></>;
    }

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme, currentTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};
