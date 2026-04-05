import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';
import { useUser } from '../context/UserContext';

import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';

export default function CheckoutScreen({ navigation }) {
  const { cartItems, getTotal, clearCart, removeFromCart } = useCart();
  const { showSuccess, showWarning } = useToastNotification();
  const { addOrder, orders, getDefaultPaymentMethod, getDefaultAddress } = useUser();
  const [loading, setLoading] = useState(false);
  const subtotal = getTotal();
  const taxAmount = +(subtotal * 0.2).toFixed(2);
  const totalAmount = +(subtotal + taxAmount).toFixed(2);

  const defaultPayment = getDefaultPaymentMethod();
  const defaultAddress = getDefaultAddress();

  const handleConfirm = async () => {
    if (cartItems.length === 0) {
      showWarning('Ajoutez des articles avant de confirmer votre commande');
      return;
    }

    setLoading(true);
    try {
      // Create order object
      const orderNumber = `#ORD-${String(orders.length + 1).padStart(3, '0')}`;
      const order = {
        id: Date.now(),
        number: orderNumber,
        date: new Date().toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }),
        total: totalAmount,
        status: 'En préparation',
        items: [...cartItems]
      };

      // Add order to user orders
      await addOrder(order);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      clearCart();
      showSuccess('Commande confirmée ! Merci pour votre achat.');
      const parentNavigation = navigation.getParent?.();
      if (parentNavigation) {
        parentNavigation.navigate('Accueil');
      } else {
        navigation.navigate('Accueil');
      }
    } catch (error) {
      showWarning('Erreur lors de la confirmation de la commande');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Récapitulatif de commande</Text>
            <Text style={styles.subtitle}>{cartItems.length} article{cartItems.length > 1 ? 's' : ''} dans votre panier</Text>
          </View>
          <View style={styles.headerIconBox}>
            <Ionicons name="receipt-outline" size={24} color={COLORS.surface} />
          </View>
        </View>
        <View style={styles.headerTag}>
          <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.primary} />
          <Text style={styles.headerTagText}>Paiement sécurisé</Text>
        </View>
      </View>

      {/* Order Items */}
      <View style={styles.itemsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Articles commandés</Text>
          <Text style={styles.sectionBadge}>{cartItems.length}</Text>
        </View>
        {cartItems.length > 0 ? cartItems.map(item => (
          <View key={item.id} style={styles.itemCard}>
            <Image source={{ uri: item.image }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.nom}</Text>
              <Text style={styles.itemCategory}>{item.categorie}</Text>
              <View style={styles.itemDetails}>
                <Text style={styles.itemQuantity}>x{item.quantity}</Text>
                <Text style={styles.itemPrice}>{(item.prix * item.quantity).toFixed(2)} €</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.removeItemBtn}
              onPress={() => removeFromCart(item.id)}
            >
              <Ionicons name="trash-outline" size={18} color={COLORS.error} />
            </TouchableOpacity>
          </View>
        )) : (
          <View style={styles.emptyBox}>
            <Ionicons name="cart-outline" size={48} color={COLORS.primary} />
            <Text style={styles.emptyMessage}>Aucun article dans votre panier</Text>
            <TouchableOpacity style={styles.continueBtn} onPress={() => navigation.getParent?.()?.navigate('Accueil') || navigation.navigate('Accueil')}>
              <LinearGradient colors={COLORS.gradientPrimary} style={styles.continueBtnGradient}>
                <Text style={styles.continueBtnText}>Continuer les achats</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Payment Method */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>💳 Moyen de paiement</Text>
        </View>
        {defaultPayment ? (
          <View style={styles.paymentCard}>
            <View style={styles.paymentHeader}>
              <Text style={styles.paymentType}>{defaultPayment.type}</Text>
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultBadgeText}>Par défaut</Text>
              </View>
            </View>
            <Text style={styles.cardNumber}>{defaultPayment.number}</Text>
            <View style={styles.paymentFooter}>
              <Text style={styles.paymentHolder}>{defaultPayment.holder}</Text>
              <Text style={styles.paymentExpiry}>{defaultPayment.expiry}</Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={styles.addPaymentBtn}>
            <Ionicons name="add-circle-outline" size={24} color={COLORS.primary} />
            <Text style={styles.addPaymentText}>Ajouter un moyen de paiement</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Delivery Address */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>📍 Adresse de livraison</Text>
        </View>
        {defaultAddress ? (
          <View style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressLabel}>{defaultAddress.label}</Text>
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultBadgeText}>Par défaut</Text>
              </View>
            </View>
            <Text style={styles.addressText}>{defaultAddress.address}</Text>
            <Text style={styles.addressPhone}>{defaultAddress.phone}</Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.addAddressBtn}>
            <Ionicons name="add-circle-outline" size={24} color={COLORS.primary} />
            <Text style={styles.addAddressText}>Ajouter une adresse</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Order Summary */}
      <View style={styles.summarySection}>
        <Text style={styles.sectionTitle}>Récapitulatif</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Sous-total</Text>
            <Text style={styles.summaryValue}>{subtotal.toFixed(2)} €</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>TVA (20%)</Text>
            <Text style={styles.summaryValue}>{taxAmount.toFixed(2)} €</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Livraison</Text>
            <Text style={styles.summaryValue}>Gratuite</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{totalAmount.toFixed(2)} €</Text>
          </View>
        </View>
      </View>

      {/* Confirm Button */}
      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={[styles.confirmBtn, loading && { opacity: 0.6 }]}
          onPress={handleConfirm}
          disabled={loading}
        >
          <LinearGradient
            colors={COLORS.gradientPrimary}
            style={styles.confirmBtnGradient}
          >
            {loading ? (
              <ActivityIndicator size="small" color={COLORS.surface} />
            ) : (
              <Text style={styles.confirmBtnText}>✅ Confirmer la commande</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Header
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
  },

  // Items Section
  itemsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: RADIUS.lg,
    marginBottom: 12,
    ...SHADOWS.light,
  },
  itemImage: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.lg,
    marginRight: 12,
    backgroundColor: COLORS.background,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  itemCategory: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
  },
  itemDetails: {
    alignItems: 'flex-end',
  },
  itemQuantity: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  removeItemBtn: {
    marginTop: 10,
    width: 34,
    height: 34,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.error + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  // Summary Section
  summarySection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 20,
    ...SHADOWS.medium,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.xl,
    color: COLORS.surface,
    fontSize: SIZES.sm,
    fontWeight: '700',
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.xl,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  headerTag: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
    ...SHADOWS.light,
  },
  headerTagText: {
    marginLeft: 8,
    color: COLORS.textSecondary,
    fontSize: SIZES.sm,
    fontWeight: '500',
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.light,
  },
  emptyMessage: {
    marginTop: 12,
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  continueBtn: {
    marginTop: 20,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    width: '100%',
  },
  continueBtnGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  continueBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.md,
    fontWeight: '700',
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
    paddingTop: 16,
    marginTop: 8,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  // Actions Section
  actionsSection: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  confirmBtn: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  confirmBtnGradient: {
    padding: 18,
    alignItems: 'center',
  },
  confirmBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.lg,
    fontWeight: '600',
  },

  // Payment Method Section
  paymentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    ...SHADOWS.light,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentType: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardNumber: {
    fontSize: SIZES.lg,
    fontWeight: '500',
    color: COLORS.text,
    letterSpacing: 1,
    marginBottom: 12,
  },
  paymentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentHolder: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
  },
  paymentExpiry: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
  },
  addPaymentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    borderStyle: 'dashed',
  },
  addPaymentText: {
    fontSize: SIZES.md,
    color: COLORS.primary,
    marginLeft: 8,
  },

  // Address Section
  addressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    ...SHADOWS.light,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressLabel: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  addressText: {
    fontSize: SIZES.md,
    color: COLORS.text,
    marginBottom: 8,
    lineHeight: 20,
  },
  addressPhone: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
  },
  addAddressBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    borderStyle: 'dashed',
  },
  addAddressText: {
    fontSize: SIZES.md,
    color: COLORS.primary,
    marginLeft: 8,
  },

  // Default Badge
  defaultBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  defaultBadgeText: {
    fontSize: SIZES.xs,
    color: COLORS.surface,
    fontWeight: '600',
  },
});

