import React, { createContext, useContext, useState, useEffect } from 'react';
import { LIGHT_COLORS, DARK_COLORS } from '../constants/theme';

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

    // Palettes live in constants/theme.js so light and dark are guaranteed to
    // expose the same token names.
    const currentTheme = isDarkMode ? DARK_COLORS : LIGHT_COLORS;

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
