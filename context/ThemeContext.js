import React, { createContext, useContext, useState, useEffect } from 'react';

let AsyncStorage = null;
try {
    AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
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

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [loading, setLoading] = useState(true);

    const lightTheme = {
        background: '#F5F5F5',
        surface: '#FFFFFF',
        primary: '#6366F1',
        accent: '#EC4899',
        success: '#10B981',
        error: '#EF4444',
        warning: '#F59E0B',
        text: '#1F2937',
        textMuted: '#6B7280',
        border: '#E5E7EB',
        gradientPrimary: ['#6366F1', '#8B5CF6'],
        shadowColor: '#000000',
    };

    const darkTheme = {
        background: '#0F172A',
        surface: '#1E293B',
        primary: '#818CF8',
        accent: '#F472B6',
        success: '#34D399',
        error: '#F87171',
        warning: '#FBBF24',
        text: '#F1F5F9',
        textMuted: '#94A3B8',
        border: '#334155',
        gradientPrimary: ['#818CF8', '#A78BFA'],
        shadowColor: '#000000',
    };

    const currentTheme = isDarkMode ? darkTheme : lightTheme;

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
            // ignore
        } finally {
            setLoading(false);
        }
    };

    const toggleTheme = async () => {
        try {
            const newMode = !isDarkMode;
            setIsDarkMode(newMode);
            await AsyncStorage.setItem('appTheme', JSON.stringify(newMode));
        } catch (error) {
            // ignore
        }
    };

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
