/**
 * 📄 ProductDetailsScreen - Détails d'un produit
 * Affiche les informations complètes d'un produit avec image, description, prix
 * Permet d'ajouter au panier avec sélecteur de quantité
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';

// Dimensions de l'écran pour les calculs responsives
const { width } = Dimensions.get('window');

export default function ProductDetailsScreen({ route, navigation }) {
  // ============================================
  // PARAMÈTRES ET ÉTATS
  // ============================================
  const { product } = route.params;                           // Produit passé en paramètre
  const { addToCart } = useCart();                            // Fonction ajouter au panier
  const { showSuccess } = useToastNotification();             // Notification de succès

  const [quantity, setQuantity] = useState(1);                // Quantité sélectionnée
  const [imageError, setImageError] = useState(false);        // Erreur de chargement image
  const [loadingCart, setLoadingCart] = useState(false);      // Loading ajout panier
  const [loadingOrder, setLoadingOrder] = useState(false);    // Loading commande directe

  // ============================================
  // GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================

  // Ajouter au panier avec gestion du loading
  const handleAddToCart = async () => {
    setLoadingCart(true);
    try {
      // Ajouter la quantité sélectionnée
      for (let i = 0; i < quantity; i++) {
        addToCart(product);
      }
      showSuccess(`${quantity} x ${product.nom} ajouté(s) au panier`);
      setQuantity(1); // Réinitialiser la quantité
    } finally {
      setLoadingCart(false);
    }
  };

  const handleOrderNow = async () => {
    setLoadingOrder(true);
    try {
      for (let i = 0; i < quantity; i++) {
        addToCart(product);
      }
      showSuccess(`${quantity} x ${product.nom} ajouté(s), direction le panier`);
      setQuantity(1);
      const tabNavigation = navigation.getParent?.();
      if (tabNavigation) {
        tabNavigation.navigate('Panier', { screen: 'CartCheckout' });
      } else {
        navigation.navigate('Panier');
      }
    } finally {
      setLoadingOrder(false);
    }
  };

  const updateQuantity = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= 99) {
      setQuantity(newQuantity);
    }
  };

  const totalPrice = (product.prix * quantity).toFixed(2);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Product Image */}
      <View style={styles.imageContainer}>
        {imageError ? (
          <View style={[styles.productImage, styles.placeholderImage]}>
            <Text style={styles.placeholderText}>📦</Text>
          </View>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
            onError={() => setImageError(true)}
          />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.4)']}
          style={styles.imageOverlay}
        />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{product.categorie}</Text>
        </View>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.priceTag}>
          <Text style={styles.priceTagText}>{product.prix} €</Text>
        </View>
      </View>

      {/* Product Info */}
      <View style={styles.content}>
        {/* Product Header */}
        <View style={styles.productHeader}>
          <View style={styles.header}>
            <Text style={styles.name}>{product.nom}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={18} color={COLORS.primary} />
              <Text style={styles.ratingText}>4.8 • 120 avis</Text>
            </View>
          </View>

          <View style={styles.categoryContainer}>
            <View style={styles.categoryRow}>
              <Ionicons name="pricetag-outline" size={16} color={COLORS.primary} />
              <Text style={styles.categoryLabel}>Catégorie</Text>
            </View>
            <Text style={styles.category}>{product.categorie}</Text>
          </View>
        </View>

        {/* Product Details */}
        <View style={styles.detailsSection}>
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          <View style={styles.featuresContainer}>
            <Text style={styles.featuresTitle}>Caractéristiques</Text>
            <View style={styles.featuresList}>
              <View style={styles.feature}>
                <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                <Text style={styles.featureText}>Produit de qualité</Text>
              </View>
              <View style={styles.feature}>
                <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                <Text style={styles.featureText}>Livraison rapide</Text>
              </View>
              <View style={styles.feature}>
                <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                <Text style={styles.featureText}>Satisfait ou remboursé</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Purchase Section - Quantity + Add to Cart */}
        <View style={styles.purchaseSection}>
          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>Quantité</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => updateQuantity(-1)}
              >
                <Text style={styles.quantityBtnText}>-</Text>
              </TouchableOpacity>
              <View style={styles.quantityDisplay}>
                <Text style={styles.quantity}>{quantity}</Text>
              </View>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => updateQuantity(1)}
              >
                <Text style={styles.quantityBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.totalPrice}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{totalPrice} €</Text>
            </View>
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={[styles.btnCart, loadingCart && styles.btnDisabled]}
            onPress={handleAddToCart}
            disabled={loadingCart}
          >
            <LinearGradient
              colors={COLORS.gradientPrimary}
              style={styles.btnGradient}
            >
              <View style={styles.btnContent}>
                {loadingCart ? (
                  <ActivityIndicator size="small" color={COLORS.surface} />
                ) : (
                  <>
                    <Ionicons name="cart" size={20} color={COLORS.surface} />
                    <Text style={styles.btnText}>Ajouter au panier</Text>
                  </>
                )}
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Order Now Button */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[styles.btnOrder, loadingOrder && styles.btnDisabled]}
            onPress={handleOrderNow}
            disabled={loadingOrder}
          >
            <LinearGradient
              colors={COLORS.gradientSecondary}
              style={styles.btnGradient}
            >
              <View style={styles.btnContent}>
                {loadingOrder ? (
                  <ActivityIndicator size="small" color={COLORS.surface} />
                ) : (
                  <>
                    <Ionicons name="flash" size={20} color={COLORS.surface} />
                    <Text style={styles.btnText}>Commander maintenant</Text>
                  </>
                )}
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Image Styles
  imageContainer: {
    position: 'relative',
    backgroundColor: COLORS.surface,
  },
  productImage: {
    width: '100%',
    height: 350,
    resizeMode: 'cover',
  },
  placeholderImage: {
    backgroundColor: '#E8E6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 80,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  categoryBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(99, 102, 241, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.xl,
  },
  categoryBadgeText: {
    color: COLORS.surface,
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    width: 44,
    height: 44,
    borderRadius: RADIUS.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  backIcon: {
    fontSize: SIZES.xl,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  priceTag: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
    ...SHADOWS.medium,
  },
  priceTagText: {
    color: COLORS.surface,
    fontSize: SIZES.lg,
    fontWeight: 'bold',
  },

  // Content Styles
  content: {
    padding: 20,
  },

  // Product Header Section
  productHeader: {
    marginBottom: 24,
  },
  header: {
    marginBottom: 16,
  },
  name: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
    lineHeight: 32,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stars: {
    fontSize: SIZES.md,
  },
  ratingText: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },

  // Purchase Section
  purchaseSection: {
    marginBottom: 20,
  },
  quantitySection: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: RADIUS.xl,
    marginBottom: 16,
    ...SHADOWS.medium,
  },
  quantityLabel: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  quantityBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  quantityBtnText: {
    fontSize: SIZES.xl,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  quantityDisplay: {
    width: 60,
    alignItems: 'center',
    marginHorizontal: 20,
  },
  quantity: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  totalPrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: SIZES.lg,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  // Details Section
  detailsSection: {
    marginBottom: 30,
  },

  // Category Styles
  categoryContainer: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: RADIUS.lg,
    ...SHADOWS.light,
  },
  categoryLabel: {
    fontSize: SIZES.xs,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 4,
  },
  category: {
    fontSize: SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },

  // Description Styles
  descriptionContainer: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: RADIUS.lg,
    marginBottom: 16,
    ...SHADOWS.light,
  },
  descriptionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  description: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },

  // Features Styles
  featuresContainer: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: RADIUS.lg,
    ...SHADOWS.light,
  },
  featuresTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  featuresList: {
    gap: 12,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    fontSize: SIZES.md,
    color: COLORS.success,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },

  // Actions Section
  actionsSection: {
    marginBottom: 20,
  },
  btnCart: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  btnOrder: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnGradient: {
    padding: 18,
    alignItems: 'center',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnText: {
    color: COLORS.surface,
    fontSize: SIZES.lg,
    fontWeight: '600',
  },
});
