import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useToastNotification } from '../context/ToastContext';
import { SIZES, SHADOWS, RADIUS, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function ProductDetailsScreen({ route, navigation }) {
  const { product } = route.params;
  const { addToCart } = useCart();
  const { showSuccess } = useToastNotification();
  const { currentTheme } = useTheme();
  const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);

  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);
  const [loadingCart, setLoadingCart] = useState(false);
  const [loadingOrder, setLoadingOrder] = useState(false);

  const handleAddToCart = async () => {
    setLoadingCart(true);
    try {
      addToCart(product, quantity);
      showSuccess(`${quantity} x ${product.nom} ajouté(s) au panier`);
      setQuantity(1);
    } finally {
      setLoadingCart(false);
    }
  };

  const handleOrderNow = async () => {
    setLoadingOrder(true);
    try {
      addToCart(product, quantity);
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
      <View style={styles.imageContainer}>
        {imageError ? (
          <View style={[styles.productImage, styles.placeholderImage]}>
            <Ionicons name="image-outline" size={64} color={currentTheme.textMuted} />
          </View>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
            onError={() => setImageError(true)}
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Photo du produit ${product.nom}`}
          />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.4)']}
          style={styles.imageOverlay}
        />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{product.categorie}</Text>
        </View>
        <View style={styles.priceTag}>
          <Text style={styles.priceTagText}>{product.prix} €</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.productHeader}>
          <View style={styles.header}>
            <Text style={styles.name} accessibilityRole="header">{product.nom}</Text>
            {product.rating != null && (
              <View
                style={styles.ratingRow}
                accessible
                accessibilityLabel={`Note ${product.rating.toFixed(1).replace('.', ',')} sur 5`}
              >
                <Ionicons name="star" size={18} color={currentTheme.primary} />
                <Text style={styles.ratingText}>{product.rating.toFixed(1)} / 5</Text>
              </View>
            )}
          </View>

          <View style={styles.categoryContainer}>
            <View style={styles.categoryRow}>
              <Ionicons name="pricetag-outline" size={16} color={currentTheme.primary} />
              <Text style={styles.categoryLabel}>Catégorie</Text>
            </View>
            <Text style={styles.category}>{product.categorie}</Text>
          </View>
        </View>

        <View style={styles.detailsSection}>
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          <View style={styles.featuresContainer}>
            <Text style={styles.featuresTitle}>Caractéristiques</Text>
            <View style={styles.featuresList}>
              <View style={styles.feature}>
                <Ionicons name="checkmark-circle" size={18} color={currentTheme.success} />
                <Text style={styles.featureText}>Produit de qualité</Text>
              </View>
              <View style={styles.feature}>
                <Ionicons name="checkmark-circle" size={18} color={currentTheme.success} />
                <Text style={styles.featureText}>Livraison rapide</Text>
              </View>
              <View style={styles.feature}>
                <Ionicons name="checkmark-circle" size={18} color={currentTheme.success} />
                <Text style={styles.featureText}>Satisfait ou remboursé</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.purchaseSection}>
          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>Quantité</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => updateQuantity(-1)}
                accessibilityRole="button"
                accessibilityLabel="Diminuer la quantité"
                accessibilityState={{ disabled: quantity <= 1 }}
              >
                <Text style={styles.quantityBtnText}>-</Text>
              </TouchableOpacity>
              <View
                style={styles.quantityDisplay}
                accessible
                accessibilityLabel={`Quantité : ${quantity}`}
              >
                <Text style={styles.quantity}>{quantity}</Text>
              </View>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => updateQuantity(1)}
                accessibilityRole="button"
                accessibilityLabel="Augmenter la quantité"
                accessibilityState={{ disabled: quantity >= 99 }}
              >
                <Text style={styles.quantityBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.totalPrice}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{totalPrice} €</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btnCart, loadingCart && styles.btnDisabled]}
            onPress={handleAddToCart}
            disabled={loadingCart}
            accessibilityRole="button"
            accessibilityLabel={`Ajouter ${quantity} ${product.nom} au panier`}
            accessibilityState={{ disabled: loadingCart, busy: loadingCart }}
          >
            <LinearGradient
              colors={currentTheme.gradientPrimary}
              style={styles.btnGradient}
            >
              <View style={styles.btnContent}>
                {loadingCart ? (
                  <ActivityIndicator size="small" color={currentTheme.textPrimary} />
                ) : (
                  <>
                    <Ionicons name="cart" size={20} color={currentTheme.textPrimary} />
                    <Text style={styles.btnText}>Ajouter au panier</Text>
                  </>
                )}
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[styles.btnOrder, loadingOrder && styles.btnDisabled]}
            onPress={handleOrderNow}
            disabled={loadingOrder}
            accessibilityRole="button"
            accessibilityLabel="Commander maintenant"
            accessibilityState={{ disabled: loadingOrder, busy: loadingOrder }}
          >
            <LinearGradient
              colors={currentTheme.gradientSecondary}
              style={styles.btnGradient}
            >
              <View style={styles.btnContent}>
                {loadingOrder ? (
                  <ActivityIndicator size="small" color={currentTheme.textPrimary} />
                ) : (
                  <>
                    <Ionicons name="flash" size={20} color={currentTheme.textPrimary} />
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

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: theme.surface,
  },
  productImage: {
    width: '100%',
    height: 350,
    resizeMode: 'cover',
  },
  placeholderImage: {
    backgroundColor: theme.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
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
    backgroundColor: theme.primaryDark + 'E6',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.xl,
  },
  categoryBadgeText: {
    color: theme.textPrimary,
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
  priceTag: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: theme.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.xl,
    ...SHADOWS.medium,
  },
  priceTagText: {
    color: theme.textPrimary,
    fontSize: SIZES.lg,
    fontWeight: 'bold',
  },
  content: {
    padding: SPACING.xl,
  },
  productHeader: {
    marginBottom: SPACING.xxl,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  name: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.sm,
    lineHeight: 32,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stars: {
    fontSize: SIZES.md,
  },
  ratingText: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  purchaseSection: {
    marginBottom: SPACING.xl,
  },
  quantitySection: {
    backgroundColor: theme.surface,
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  quantityLabel: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    fontWeight: '600',
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  quantityBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.round,
    backgroundColor: theme.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  quantityBtnText: {
    fontSize: SIZES.xl,
    color: theme.primary,
    fontWeight: 'bold',
  },
  quantityDisplay: {
    width: 60,
    alignItems: 'center',
    marginHorizontal: SPACING.xl,
  },
  quantity: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.text,
  },
  totalPrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  totalLabel: {
    fontSize: SIZES.lg,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.primary,
  },
  detailsSection: {
    marginBottom: SPACING.xxxl,
  },
  categoryContainer: {
    backgroundColor: theme.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    ...SHADOWS.light,
  },
  categoryLabel: {
    fontSize: SIZES.xs,
    color: theme.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  category: {
    fontSize: SIZES.md,
    color: theme.text,
    fontWeight: '500',
  },
  descriptionContainer: {
    backgroundColor: theme.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.light,
  },
  descriptionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: SIZES.md,
    color: theme.textSecondary,
    lineHeight: 24,
  },
  featuresContainer: {
    backgroundColor: theme.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    ...SHADOWS.light,
  },
  featuresTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.lg,
  },
  featuresList: {
    gap: SPACING.md,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  featureIcon: {
    fontSize: SIZES.md,
    color: theme.success,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: SIZES.md,
    color: theme.text,
    fontWeight: '500',
  },
  actionsSection: {
    marginBottom: SPACING.xl,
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
    padding: SPACING.xl,
    alignItems: 'center',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  btnText: {
    color: theme.textPrimary,
    fontSize: SIZES.lg,
    fontWeight: '600',
  },
});
