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

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            setLoading(true);

            const userData = await AsyncStorage.getItem('userData');
            if (userData) {
                setUser(JSON.parse(userData));
            } else {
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

            const ordersData = await AsyncStorage.getItem('userOrders');
            if (ordersData) {
                setOrders(JSON.parse(ordersData));
            }

            const favoritesData = await AsyncStorage.getItem('userFavorites');
            if (favoritesData) {
                setFavorites(JSON.parse(favoritesData));
            }

            const paymentData = await AsyncStorage.getItem('userPaymentMethods');
            if (paymentData) {
                setPaymentMethods(JSON.parse(paymentData));
            } else {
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

            const addressesData = await AsyncStorage.getItem('userAddresses');
            if (addressesData) {
                setAddresses(JSON.parse(addressesData));
            } else {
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

            const savedSettings = await AsyncStorage.getItem('appSettings');
            if (savedSettings) {
                setSettings(JSON.parse(savedSettings));
            }
        } catch (error) {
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
        } finally {
            setLoading(false);
        }
    };

    const updateUser = async (updatedUserData) => {
        try {
            const newUser = { ...user, ...updatedUserData };
            setUser(newUser);
            await AsyncStorage.setItem('userData', JSON.stringify(newUser));
        } catch (error) {
            // ignore
        }
    };

    const updateSettings = async (newSettings) => {
        try {
            const merged = { ...settings, ...newSettings };
            setSettings(merged);
            await AsyncStorage.setItem('appSettings', JSON.stringify(merged));
        } catch (error) {
            // ignore
        }
    };

    const addOrder = async (order) => {
        try {
            const newOrders = [...orders, order];
            setOrders(newOrders);
            await AsyncStorage.setItem('userOrders', JSON.stringify(newOrders));
        } catch (error) {
            // ignore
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
            // ignore
        }
    };

    const removeFromFavorites = async (productId) => {
        try {
            const newFavorites = favorites.filter(fav => fav.id !== productId);
            setFavorites(newFavorites);
            await AsyncStorage.setItem('userFavorites', JSON.stringify(newFavorites));
        } catch (error) {
            // ignore
        }
    };

    const isFavorite = (productId) => {
        return favorites.some(fav => fav.id === productId);
    };

    const addPaymentMethod = async (method) => {
        try {
            const newMethods = [
                ...paymentMethods,
                { id: Date.now(), default: paymentMethods.length === 0, ...method },
            ];
            setPaymentMethods(newMethods);
            await AsyncStorage.setItem('userPaymentMethods', JSON.stringify(newMethods));
        } catch (error) {
            // ignore
        }
    };

    const removePaymentMethod = async (methodId) => {
        try {
            let newMethods = paymentMethods.filter(pm => pm.id !== methodId);
            // Never leave the list without a default card.
            if (newMethods.length > 0 && !newMethods.some(pm => pm.default)) {
                newMethods = newMethods.map((pm, i) => (i === 0 ? { ...pm, default: true } : pm));
            }
            setPaymentMethods(newMethods);
            await AsyncStorage.setItem('userPaymentMethods', JSON.stringify(newMethods));
        } catch (error) {
            // ignore
        }
    };

    const addAddress = async (address) => {
        try {
            const newAddresses = [
                ...addresses,
                { id: Date.now(), default: addresses.length === 0, ...address },
            ];
            setAddresses(newAddresses);
            await AsyncStorage.setItem('userAddresses', JSON.stringify(newAddresses));
        } catch (error) {
            // ignore
        }
    };

    const removeAddress = async (addressId) => {
        try {
            let newAddresses = addresses.filter(addr => addr.id !== addressId);
            if (newAddresses.length > 0 && !newAddresses.some(addr => addr.default)) {
                newAddresses = newAddresses.map((addr, i) => (i === 0 ? { ...addr, default: true } : addr));
            }
            setAddresses(newAddresses);
            await AsyncStorage.setItem('userAddresses', JSON.stringify(newAddresses));
        } catch (error) {
            // ignore
        }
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
            setOrders([]);
            setFavorites([]);
            setSettings({
                notifications: true,
                darkMode: false,
                newsletter: false,
                biometric: true,
            });
            // Screens read `user`, `paymentMethods` and `addresses` without null
            // guards, so recreate the demo defaults instead of leaving them empty.
            await loadUserData();
        } catch (error) {
            // ignore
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
                addPaymentMethod,
                removePaymentMethod,
                addAddress,
                removeAddress,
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
