import React, { createContext, useContext, useState, useEffect } from 'react';

// Try to import AsyncStorage if available, otherwise use dummy
let AsyncStorage = null;
try {
    AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
    // AsyncStorage not installed, use memory-based storage
    // Silently use in-memory storage as fallback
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

const UserContext = createContext();

export function UserProvider({ children }) {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [settings, setSettings] = useState({
        notifications: true,
        darkMode: false,
        newsletter: false,
        biometric: true,
    });
    const [loading, setLoading] = useState(true);

    // Load user and settings on mount
    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            setLoading(true);

            // Load user data
            const userData = await AsyncStorage.getItem('userData');
            if (userData) {
                setUser(JSON.parse(userData));
            } else {
                // Default user
                const defaultUser = {
                    id: 'user_001',
                    name: 'Ahmed Ben Ali',
                    email: 'ahmed@example.com',
                    ville: 'Tunis',
                    phone: '+216 90 123 456',
                    member: true,
                    joinDate: 'Juin 2024',
                    avatar: 'AB',
                };
                setUser(defaultUser);
                await AsyncStorage.setItem('userData', JSON.stringify(defaultUser));
            }

            // Load orders
            const ordersData = await AsyncStorage.getItem('userOrders');
            if (ordersData) {
                setOrders(JSON.parse(ordersData));
            }

            // Load favorites
            const favoritesData = await AsyncStorage.getItem('userFavorites');
            if (favoritesData) {
                setFavorites(JSON.parse(favoritesData));
            }

            // Load payment methods
            const paymentData = await AsyncStorage.getItem('userPaymentMethods');
            if (paymentData) {
                setPaymentMethods(JSON.parse(paymentData));
            } else {
                // Default payment method
                const defaultPayment = [{
                    id: 1,
                    number: '•••• •••• •••• 4242',
                    holder: 'Ahmed Ben Ali',
                    expiry: '12/26',
                    type: 'Visa',
                    default: true,
                }];
                setPaymentMethods(defaultPayment);
                await AsyncStorage.setItem('userPaymentMethods', JSON.stringify(defaultPayment));
            }

            // Load addresses
            const addressesData = await AsyncStorage.getItem('userAddresses');
            if (addressesData) {
                setAddresses(JSON.parse(addressesData));
            } else {
                // Default address
                const defaultAddress = [{
                    id: 1,
                    label: 'Domicile',
                    address: '123 Rue de la Paix, Tunis 1000',
                    phone: '+216 90 123 456',
                    default: true,
                }];
                setAddresses(defaultAddress);
                await AsyncStorage.setItem('userAddresses', JSON.stringify(defaultAddress));
            }

            // Load settings
            const savedSettings = await AsyncStorage.getItem('appSettings');
            if (savedSettings) {
                setSettings(JSON.parse(savedSettings));
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            // Fallback to default user
            setUser({
                id: 'user_001',
                name: 'Ahmed Ben Ali',
                email: 'ahmed@example.com',
                ville: 'Tunis',
                phone: '+216 90 123 456',
                member: true,
                joinDate: 'Juin 2024',
                avatar: 'AB',
            });
            setLoading(false);
        }
    };

    const updateUser = async (updatedUserData) => {
        try {
            const newUser = { ...user, ...updatedUserData };
            setUser(newUser);
            await AsyncStorage.setItem('userData', JSON.stringify(newUser));
        } catch (error) {
            console.error('Error updating user:', error);
        }
    };

    const updateSettings = async (newSettings) => {
        try {
            const merged = { ...settings, ...newSettings };
            setSettings(merged);
            await AsyncStorage.setItem('appSettings', JSON.stringify(merged));
        } catch (error) {
            console.error('Error updating settings:', error);
        }
    };

    const addOrder = async (order) => {
        try {
            const newOrders = [...orders, order];
            setOrders(newOrders);
            await AsyncStorage.setItem('userOrders', JSON.stringify(newOrders));
        } catch (error) {
            console.error('Error adding order:', error);
        }
    };

    const addToFavorites = async (product) => {
        try {
            if (!favorites.find(fav => fav.id === product.id)) {
                const newFavorites = [...favorites, product];
                setFavorites(newFavorites);
                await AsyncStorage.setItem('userFavorites', JSON.stringify(newFavorites));
            }
        } catch (error) {
            console.error('Error adding to favorites:', error);
        }
    };

    const removeFromFavorites = async (productId) => {
        try {
            const newFavorites = favorites.filter(fav => fav.id !== productId);
            setFavorites(newFavorites);
            await AsyncStorage.setItem('userFavorites', JSON.stringify(newFavorites));
        } catch (error) {
            console.error('Error removing from favorites:', error);
        }
    };

    const isFavorite = (productId) => {
        return favorites.some(fav => fav.id === productId);
    };

    const getDefaultPaymentMethod = () => {
        return paymentMethods.find(pm => pm.default) || paymentMethods[0];
    };

    const getDefaultAddress = () => {
        return addresses.find(addr => addr.default) || addresses[0];
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('userData');
            await AsyncStorage.removeItem('userOrders');
            await AsyncStorage.removeItem('userFavorites');
            await AsyncStorage.removeItem('userPaymentMethods');
            await AsyncStorage.removeItem('userAddresses');
            await AsyncStorage.removeItem('appSettings');
            setUser(null);
            setOrders([]);
            setFavorites([]);
            setPaymentMethods([]);
            setAddresses([]);
            setSettings({
                notifications: true,
                darkMode: false,
                newsletter: false,
                biometric: true,
            });
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    return (
        <UserContext.Provider
            value={{
                user,
                orders,
                favorites,
                paymentMethods,
                addresses,
                settings,
                loading,
                updateUser,
                updateSettings,
                addOrder,
                addToFavorites,
                removeFromFavorites,
                isFavorite,
                getDefaultPaymentMethod,
                getDefaultAddress,
                logout,
                loadUserData,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};
