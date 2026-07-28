import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, Alert, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { SIZES, SHADOWS, RADIUS, TOUCH_TARGET, hitSlopFor, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function CartScreen({ navigation }) {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getTotal, getTotalItems } = useCart();
  const { showSuccess, showWarning } = useToastNotification();
  const { currentTheme } = useTheme();
  const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);
  const [failedImages, setFailedImages] = useState({});

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handleImageError = (productId) => {
    setFailedImages(prev => ({ ...prev, [productId]: true }));
  };

  const handleRemoveItem = (itemId, itemName) => {
    Alert.alert(
      'Confirmer la suppression',
      `Êtes-vous sûr de vouloir supprimer "${itemName}" du panier ?`,
      [
        {
          text: 'Annuler',
          onPress: () => { },
          style: 'cancel',
        },
        {
          text: 'Supprimer',
          onPress: () => {
            removeFromCart(itemId);
            showWarning(`${itemName} supprimé du panier`);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleExploreProducts = () => {
    const parentNavigation = navigation.getParent?.();
    if (parentNavigation) {
      parentNavigation.navigate('Accueil');
    } else {
      navigation.navigate('Accueil');
    }
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.empty}>
          <View style={styles.emptyAnimation}>
            <View style={styles.emptyIconGlow} />
            <View style={styles.emptyIconWrapper}>
              <Ionicons name="cart-outline" size={72} color={currentTheme.primary} />
            </View>
          </View>
          <Text style={styles.emptyTitle}>Votre panier est vide</Text>
          <Text style={styles.emptySubtitle}>Découvrez nos produits et commencez vos achats</Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={handleExploreProducts}
            accessibilityRole="button"
            accessibilityLabel="Explorer les produits"
          >
            <LinearGradient
              colors={currentTheme.gradientPrimary}
              style={styles.shopBtnGradient}
            >
              <Text style={styles.shopBtnText}>Explorer les produits</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {failedImages[item.id] ? (
        <View style={[styles.productImage, styles.placeholderImage]}>
          <Ionicons name="image-outline" size={28} color={currentTheme.textMuted} />
        </View>
      ) : (
        <Image
          source={{ uri: item.image }}
          style={styles.productImage}
          onError={() => handleImageError(item.id)}
        />
      )}

      <View style={styles.productInfo}>
        <Text style={styles.name} numberOfLines={2}>{item.nom}</Text>
        <Text style={styles.category}>{item.categorie}</Text>
        <Text style={styles.unitPrice}>{item.prix} € / unité</Text>
      </View>

      <View style={styles.quantitySection}>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityBtn}
            onPress={() => handleQuantityChange(item.id, item.quantity - 1)}
            hitSlop={hitSlopFor(32)}
            accessibilityRole="button"
            accessibilityLabel={`Diminuer la quantité de ${item.nom}`}
          >
            <Text style={styles.quantityBtnText}>−</Text>
          </TouchableOpacity>

          <View
            style={styles.quantityDisplay}
            accessible
            accessibilityLabel={`Quantité : ${item.quantity}`}
          >
            <Text style={styles.quantity}>{item.quantity}</Text>
          </View>

          <TouchableOpacity
            style={styles.quantityBtn}
            onPress={() => handleQuantityChange(item.id, item.quantity + 1)}
            hitSlop={hitSlopFor(32)}
            accessibilityRole="button"
            accessibilityLabel={`Augmenter la quantité de ${item.nom}`}
          >
            <Text style={styles.quantityBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.itemTotal}>{(item.prix * item.quantity).toFixed(2)} €</Text>
      </View>

      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => handleRemoveItem(item.id, item.nom)}
        hitSlop={hitSlopFor(36)}
        accessibilityRole="button"
        accessibilityLabel={`Supprimer ${item.nom} du panier`}
      >
        <Ionicons name="trash-outline" size={18} color={currentTheme.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.itemCount}>
        {getTotalItems()} article{getTotalItems() > 1 ? 's' : ''}
      </Text>

      {/* Cart Items */}
      <FlatList
        data={cartItems}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyList}>
            <Text style={styles.emptyListText}>Aucun article dans le panier</Text>
          </View>
        }
      />

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Sous-total</Text>
            <Text style={styles.summaryValue}>{getTotal().toFixed(2)} €</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Livraison</Text>
            <Text style={styles.summaryValue}>Gratuite</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{getTotal().toFixed(2)} €</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => navigation.navigate('CartCheckout')}
          accessibilityRole="button"
          accessibilityLabel={`Passer commande, total ${getTotal().toFixed(2)} euros`}
        >
          <LinearGradient
            colors={currentTheme.gradientPrimary}
            style={styles.checkoutBtnGradient}
          >
            <View style={styles.checkoutBtnContent}>
              <Ionicons name="card-outline" size={18} color={currentTheme.textPrimary} />
              <Text style={styles.checkoutBtnText}>Passer commande</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearBtn}
          accessibilityRole="button"
          accessibilityLabel="Vider le panier"
          onPress={() => Alert.alert(
            'Vider le panier',
            'Êtes-vous sûr de vouloir supprimer tous les articles ?',
            [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Vider', style: 'destructive', onPress: clearCart }
            ]
          )}
        >
          <Text style={styles.clearBtnText}>Vider le panier</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  // Item count line under the native header
  itemCount: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
  },

  // Empty State
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xxxxl,
  },
  emptyAnimation: {
    position: 'relative',
    marginBottom: SPACING.xxl,
  },
  emptyIconWrapper: {
    width: 110,
    height: 110,
    borderRadius: RADIUS.round,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  emptyIcon: {
    fontSize: 80,
  },
  emptyIconGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: RADIUS.round,
    backgroundColor: theme.primary + '20',
    ...SHADOWS.medium,
  },
  emptyTitle: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: SIZES.md,
    color: theme.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xxxxl,
    lineHeight: 22,
  },
  shopBtn: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  shopBtnGradient: {
    paddingHorizontal: SPACING.xxxl,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  shopBtnText: {
    color: theme.textPrimary,
    fontSize: SIZES.md,
    fontWeight: '600',
  },

  // Cart Items
  listContainer: {
    padding: SPACING.xl,
    paddingBottom: SPACING.huge * 4,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
    alignItems: 'center',
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.lg,
    marginRight: SPACING.lg,
  },
  placeholderImage: {
    backgroundColor: theme.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
  },
  name: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
    marginBottom: SPACING.xs,
  },
  category: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    marginBottom: SPACING.xs,
  },
  unitPrice: {
    fontSize: SIZES.sm,
    color: theme.primary,
    fontWeight: '500',
  },
  quantitySection: {
    alignItems: 'flex-end',
    // 20 rather than 12 so the "+" hitSlop (6) and the remove hitSlop (4) still
    // leave a 10px gap between the two touch targets.
    marginRight: SPACING.xl,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  quantityBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.round,
    backgroundColor: theme.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnText: {
    fontSize: SIZES.lg,
    color: theme.primary,
    fontWeight: 'bold',
  },
  quantityDisplay: {
    width: 40,
    alignItems: 'center',
  },
  quantity: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
  },
  itemTotal: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: theme.primary,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.round,
    backgroundColor: theme.error + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: theme.error,
    fontSize: SIZES.md,
    fontWeight: 'bold',
  },
  checkoutBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },

  // Empty List
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: SPACING.huge * 2,
  },
  emptyListText: {
    fontSize: SIZES.lg,
    color: theme.textSecondary,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.surface,
    padding: SPACING.xl,
    ...SHADOWS.large,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  summary: {
    marginBottom: SPACING.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  summaryLabel: {
    fontSize: SIZES.md,
    color: theme.textSecondary,
  },
  summaryValue: {
    fontSize: SIZES.md,
    color: theme.text,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: SPACING.md,
    marginTop: SPACING.sm,
  },
  totalLabel: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: theme.text,
  },
  totalValue: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.primary,
  },
  checkoutBtn: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.medium,
  },
  checkoutBtnGradient: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  checkoutBtnText: {
    color: theme.textPrimary,
    fontSize: SIZES.lg,
    fontWeight: '600',
  },
  clearBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    minHeight: TOUCH_TARGET,
  },
  clearBtnText: {
    color: theme.error,
    fontSize: SIZES.sm,
    fontWeight: '500',
  },
});

