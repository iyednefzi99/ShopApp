import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext();

const CART_STORAGE_KEY = 'shopapp_cart';

const inMemoryStorage = {};

const fallbackStorage = {
  getItem: async (key) => inMemoryStorage[key] || null,
  setItem: async (key, value) => { inMemoryStorage[key] = value; },
  removeItem: async (key) => { delete inMemoryStorage[key]; },
};

let storage = AsyncStorage;

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCartFromStorage();
  }, []);

  useEffect(() => {
    if (!loading) {
      saveCartToStorage(cartItems);
    }
  }, [cartItems, loading]);

  const loadCartFromStorage = async () => {
    try {
      const savedCart = await storage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      if (error.message?.includes('Native module is null')) {
        storage = fallbackStorage;
        try {
          const savedCart = await storage.getItem(CART_STORAGE_KEY);
          if (savedCart) {
            setCartItems(JSON.parse(savedCart));
          }
        } catch (fallbackError) {
          // ignore
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const saveCartToStorage = async (items) => {
    try {
      await storage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      if (error.message?.includes('Native module is null')) {
        storage = fallbackStorage;
        try {
          await storage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch (fallbackError) {
          // ignore
        }
      }
    }
  };

  const addToCart = (product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const clearCart = () => setCartItems([]);

  const getTotal = () =>
    cartItems.reduce((sum, item) => sum + item.prix * item.quantity, 0);

  const getTotalItems = () =>
    cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, getTotal, getTotalItems, loading }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
