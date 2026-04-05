import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, Alert, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function CartScreen({ navigation }) {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getTotal } = useCart();
  const { showSuccess, showWarning } = useToastNotification();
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
      '⚠️ Confirmer la suppression',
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
        <LinearGradient
          colors={COLORS.gradientPrimary}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={22} color={COLORS.surface} />
          </TouchableOpacity>
          <View style={styles.headerContentRow}>
            <Text style={styles.headerTitle}>Mon Panier</Text>
            <View style={styles.headerBadge}>
              <Ionicons name="cart-outline" size={16} color={COLORS.surface} />
              <Text style={styles.headerBadgeText}>{cartItems.length}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.empty}>
          <View style={styles.emptyAnimation}>
            <View style={styles.emptyIconWrapper}>
              <Ionicons name="cart-outline" size={72} color={COLORS.primary} />
            </View>
            <View style={styles.emptyIconGlow} />
          </View>
          <Text style={styles.emptyTitle}>Votre panier est vide</Text>
          <Text style={styles.emptySubtitle}>Découvrez nos produits et commencez vos achats</Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={handleExploreProducts}
          >
            <LinearGradient
              colors={COLORS.gradientPrimary}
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
          <Text style={styles.placeholderText}>📦</Text>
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
          >
            <Text style={styles.quantityBtnText}>−</Text>
          </TouchableOpacity>

          <View style={styles.quantityDisplay}>
            <Text style={styles.quantity}>{item.quantity}</Text>
          </View>

          <TouchableOpacity
            style={styles.quantityBtn}
            onPress={() => handleQuantityChange(item.id, item.quantity + 1)}
          >
            <Text style={styles.quantityBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.itemTotal}>{(item.prix * item.quantity).toFixed(2)} €</Text>
      </View>

      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => handleRemoveItem(item.id, item.nom)}
      >
        <Ionicons name="trash-outline" size={18} color={COLORS.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={COLORS.gradientPrimary}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Mon Panier</Text>
          <Text style={styles.headerSubtitle}>
            {cartItems.length} article{cartItems.length > 1 ? 's' : ''}
          </Text>
        </View>
      </LinearGradient>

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
            <Text style={styles.summaryValue}>{getTotal()} €</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Livraison</Text>
            <Text style={styles.summaryValue}>Gratuite</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{getTotal()} €</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => navigation.navigate('CartCheckout')}
        >
          <LinearGradient
            colors={COLORS.gradientPrimary}
            style={styles.checkoutBtnGradient}
          >
            <View style={styles.checkoutBtnContent}>
              <Ionicons name="card-outline" size={18} color={COLORS.surface} />
              <Text style={styles.checkoutBtnText}>Passer commande</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearBtn}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Header
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.round,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  backBtnText: {
    fontSize: SIZES.lg,
    color: COLORS.surface,
    fontWeight: 'bold',
  },
  headerContent: {
    flex: 1,
  },
  headerContentRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.surface,
    marginBottom: 4,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface + '20',
    borderRadius: RADIUS.xl,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  headerBadgeText: {
    color: COLORS.surface,
    fontSize: SIZES.sm,
    fontWeight: '600',
    marginLeft: 6,
  },
  headerSubtitle: {
    fontSize: SIZES.sm,
    color: COLORS.surface,
    opacity: 0.9,
  },

  // Empty State
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyAnimation: {
    position: 'relative',
    marginBottom: 24,
  },
  emptyIconWrapper: {
    width: 110,
    height: 110,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.surface,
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
    backgroundColor: COLORS.primary + '20',
    ...SHADOWS.medium,
  },
  emptyTitle: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  shopBtn: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  shopBtnGradient: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    alignItems: 'center',
  },
  shopBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.md,
    fontWeight: '600',
  },

  // Cart Items
  listContainer: {
    padding: 20,
    paddingBottom: 200,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    marginBottom: 16,
    ...SHADOWS.medium,
    alignItems: 'center',
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.lg,
    marginRight: 16,
  },
  placeholderImage: {
    backgroundColor: '#E8E6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 32,
  },
  productInfo: {
    flex: 1,
  },
  name: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  category: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  unitPrice: {
    fontSize: SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  quantitySection: {
    alignItems: 'flex-end',
    marginRight: 12,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  quantityBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnText: {
    fontSize: SIZES.lg,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  quantityDisplay: {
    width: 40,
    alignItems: 'center',
  },
  quantity: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemTotal: {
    fontSize: SIZES.md,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.error + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: COLORS.error,
    fontSize: SIZES.md,
    fontWeight: 'bold',
  },
  checkoutBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  // Empty List
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyListText: {
    fontSize: SIZES.lg,
    color: COLORS.textSecondary,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: 20,
    ...SHADOWS.large,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  summary: {
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  checkoutBtn: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginBottom: 12,
    ...SHADOWS.medium,
  },
  checkoutBtnGradient: {
    padding: 18,
    alignItems: 'center',
  },
  checkoutBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.lg,
    fontWeight: '600',
  },
  clearBtn: {
    alignItems: 'center',
    padding: 12,
  },
  clearBtnText: {
    color: COLORS.error,
    fontSize: SIZES.sm,
    fontWeight: '500',
  },
});

