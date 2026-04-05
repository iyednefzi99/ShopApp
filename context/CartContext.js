/**
 * 🛒 CartContext - Gestion du panier d'achat
 * Fournit un état global pour le panier avec persistance
 * Supporte AsyncStorage avec fallback mémoire
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Créer le contexte du panier
const CartContext = createContext();

// Clé de stockage pour AsyncStorage
const CART_STORAGE_KEY = 'shopapp_cart';

// ============================================
// STOCKAGE DE SECOURS (Fallback)
// ============================================
// Stockage en mémoire quand AsyncStorage n'est pas disponible
const inMemoryStorage = {};

// Interface de stockage de secours (même API qu'AsyncStorage)
const fallbackStorage = {
  getItem: async (key) => {
    return inMemoryStorage[key] || null;
  },
  setItem: async (key, value) => {
    inMemoryStorage[key] = value;
  },
  removeItem: async (key) => {
    delete inMemoryStorage[key];
  },
};

// Stockage actif (AsyncStorage par défaut, fallback si nécessaire)
let storage = AsyncStorage;

// ============================================
// PROVIDER DU PANIER
// ============================================
export function CartProvider({ children }) {
  // État du panier
  const [cartItems, setCartItems] = useState([]);
  // Indicateur de chargement
  const [loading, setLoading] = useState(true);

  // ============================================
  // CHARGEMENT DU PANIER AU DÉMARRAGE
  // ============================================
  useEffect(() => {
    loadCartFromStorage();
  }, []);

  // ============================================
  // SAUVEGARDE AUTOMATIQUE DU PANIER
  // ============================================
  useEffect(() => {
    if (!loading) {
      saveCartToStorage(cartItems);
    }
  }, [cartItems, loading]);

  // Charger le panier depuis le stockage
  const loadCartFromStorage = async () => {
    try {
      const savedCart = await storage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      // Si AsyncStorage échoue, basculer vers le stockage de secours
      if (error.message?.includes('Native module is null')) {
        console.warn('AsyncStorage indisponible, utilisation du stockage mémoire');
        storage = fallbackStorage;
        try {
          const savedCart = await storage.getItem(CART_STORAGE_KEY);
          if (savedCart) {
            setCartItems(JSON.parse(savedCart));
          }
        } catch (fallbackError) {
          console.warn('Erreur stockage de secours:', fallbackError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Sauvegarder le panier dans le stockage
  const saveCartToStorage = async (items) => {
    try {
      await storage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      // Si AsyncStorage échoue, basculer vers le stockage de secours
      if (error.message?.includes('Native module is null')) {
        storage = fallbackStorage;
        try {
          await storage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch (fallbackError) {
          console.warn('Erreur stockage de secours:', fallbackError);
        }
      }
    }
  };

  // ============================================
  // FONCTIONS DE GESTION DU PANIER
  // ============================================

  // Ajouter un produit (incrémente la quantité si déjà présent)
  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        // Incrémenter la quantité
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      // Ajouter nouveau produit avec quantité 1
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Supprimer complètement un produit du panier
  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  // Mettre à jour la quantité d'un produit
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

  // Vider tout le panier
  const clearCart = () => setCartItems([]);

  // Calcul du total
  const getTotal = () =>
    cartItems.reduce((sum, item) => sum + item.prix * item.quantity, 0);

  // Nombre total d'articles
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

// Hook personnalisé pour utiliser le contexte
export const useCart = () => useContext(CartContext);
