import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useToastNotification } from '../context/ToastContext';
import { useUser } from '../context/UserContext';

import { SIZES, SHADOWS, RADIUS, hitSlopFor, SPACING } from '../constants/theme';

export default function CheckoutScreen({ navigation }) {
  const { cartItems, getTotal, clearCart, removeFromCart } = useCart();
  const { showSuccess, showWarning } = useToastNotification();
  const { addOrder, orders, getDefaultPaymentMethod, getDefaultAddress } = useUser();
  const { currentTheme } = useTheme();
  const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);
  const [loading, setLoading] = useState(false);
  // Prices are TTC (as displayed in the catalogue and the cart), so the total
  // matches what the cart announced; the VAT line is informative ("dont TVA").
  const subtotal = getTotal();
  const taxAmount = +(subtotal - subtotal / 1.2).toFixed(2);
  const totalAmount = +subtotal.toFixed(2);

  const defaultPayment = getDefaultPaymentMethod();
  const defaultAddress = getDefaultAddress();

  const handleConfirm = async () => {
    if (cartItems.length === 0) {
      showWarning('Ajoutez des articles avant de confirmer votre commande');
      return;
    }

    setLoading(true);
    try {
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

      await addOrder(order);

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
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">Récapitulatif de commande</Text>
            <Text style={styles.subtitle}>{cartItems.length} article{cartItems.length > 1 ? 's' : ''} dans votre panier</Text>
          </View>
          <View style={styles.headerIconBox}>
            <Ionicons name="receipt-outline" size={24} color={currentTheme.textPrimary} />
          </View>
        </View>
        <View style={styles.headerTag}>
          <Ionicons name="shield-checkmark-outline" size={16} color={currentTheme.primary} />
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
              hitSlop={hitSlopFor(34)}
              accessibilityRole="button"
              accessibilityLabel={`Retirer ${item.nom} de la commande`}
            >
              <Ionicons name="trash-outline" size={18} color={currentTheme.error} />
            </TouchableOpacity>
          </View>
        )) : (
          <View style={styles.emptyBox}>
            <Ionicons name="cart-outline" size={48} color={currentTheme.primary} />
            <Text style={styles.emptyMessage}>Aucun article dans votre panier</Text>
            <TouchableOpacity
              style={styles.continueBtn}
              onPress={() => navigation.getParent?.()?.navigate('Accueil') || navigation.navigate('Accueil')}
              accessibilityRole="button"
              accessibilityLabel="Continuer les achats"
            >
              <LinearGradient colors={currentTheme.gradientPrimary} style={styles.continueBtnGradient}>
                <Text style={styles.continueBtnText}>Continuer les achats</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Payment Method */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="card-outline" size={20} color={currentTheme.primary} />
            <Text style={[styles.sectionTitle, styles.sectionTitleInRow]} accessibilityRole="header">Moyen de paiement</Text>
          </View>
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
          <TouchableOpacity
            style={styles.addPaymentBtn}
            onPress={() => navigation.getParent?.()?.navigate('Profil', { screen: 'Payment' })}
            accessibilityRole="button"
            accessibilityLabel="Ajouter un moyen de paiement"
          >
            <Ionicons name="add-circle-outline" size={24} color={currentTheme.primary} />
            <Text style={styles.addPaymentText}>Ajouter un moyen de paiement</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Delivery Address */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="location-outline" size={20} color={currentTheme.primary} />
            <Text style={[styles.sectionTitle, styles.sectionTitleInRow]} accessibilityRole="header">Adresse de livraison</Text>
          </View>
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
          <TouchableOpacity
            style={styles.addAddressBtn}
            onPress={() => navigation.getParent?.()?.navigate('Profil', { screen: 'Addresses' })}
            accessibilityRole="button"
            accessibilityLabel="Ajouter une adresse"
          >
            <Ionicons name="add-circle-outline" size={24} color={currentTheme.primary} />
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
            <Text style={styles.summaryLabel}>Dont TVA (20%)</Text>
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
          accessibilityRole="button"
          accessibilityLabel={`Confirmer la commande, total ${totalAmount.toFixed(2)} euros`}
          accessibilityState={{ disabled: loading, busy: loading }}
        >
          <LinearGradient
            colors={currentTheme.gradientPrimary}
            style={styles.confirmBtnGradient}
          >
            {loading ? (
              <ActivityIndicator size="small" color={currentTheme.textPrimary} />
            ) : (
              <View style={styles.confirmBtnContent}>
                <Ionicons name="checkmark-circle-outline" size={20} color={currentTheme.textPrimary} />
                <Text style={styles.confirmBtnText}>Confirmer la commande</Text>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  // Header
  header: {
    padding: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  // Without flex the text block cannot shrink inside headerRow, so a long
  // title overflows the screen instead of wrapping and shoves the icon box
  // off the right edge.
  headerText: {
    flex: 1,
    marginRight: SPACING.md,
  },
  title: {
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: SIZES.md,
    color: theme.textSecondary,
  },

  // Items Section
  itemsSection: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
  // The payment and address blocks referenced styles.section, which was never
  // defined — so they rendered with no gutter at all while the items block was
  // inset by 20. Same metrics as itemsSection to line every card up.
  section: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.lg,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.light,
  },
  itemImage: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.lg,
    marginRight: SPACING.md,
    backgroundColor: theme.background,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
    marginBottom: SPACING.xs,
  },
  itemCategory: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
  },
  itemDetails: {
    alignItems: 'flex-end',
  },
  itemQuantity: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    marginBottom: SPACING.xs,
  },
  removeItemBtn: {
    marginTop: SPACING.md,
    width: 34,
    height: 34,
    borderRadius: RADIUS.round,
    backgroundColor: theme.error + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: theme.primary,
  },

  // Summary Section
  summarySection: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.xxxl,
  },
  summaryCard: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    ...SHADOWS.medium,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sectionTitleInRow: {
    marginBottom: 0,
  },
  sectionBadge: {
    backgroundColor: theme.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.xl,
    color: theme.textPrimary,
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
    backgroundColor: theme.primary,
  },
  headerTag: {
    marginTop: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: theme.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.xl,
    ...SHADOWS.light,
  },
  headerTagText: {
    marginLeft: SPACING.sm,
    color: theme.textSecondary,
    fontSize: SIZES.sm,
    fontWeight: '500',
  },
  emptyBox: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.light,
  },
  emptyMessage: {
    marginTop: SPACING.md,
    fontSize: SIZES.md,
    color: theme.textSecondary,
    textAlign: 'center',
  },
  continueBtn: {
    marginTop: SPACING.xl,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    width: '100%',
  },
  continueBtnGradient: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  continueBtnText: {
    color: theme.textPrimary,
    fontSize: SIZES.md,
    fontWeight: '700',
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
    paddingTop: SPACING.lg,
    marginTop: SPACING.sm,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: theme.text,
  },
  totalValue: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.primary,
  },

  // Actions Section
  actionsSection: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxxxl,
  },
  confirmBtn: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  confirmBtnGradient: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  confirmBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  confirmBtnText: {
    color: theme.textPrimary,
    fontSize: SIZES.lg,
    fontWeight: '600',
  },

  // Payment Method Section
  paymentCard: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.light,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  paymentType: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
  },
  cardNumber: {
    fontSize: SIZES.lg,
    fontWeight: '500',
    color: theme.text,
    letterSpacing: 1,
    marginBottom: SPACING.md,
  },
  paymentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentHolder: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
  },
  paymentExpiry: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
  },
  addPaymentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    borderWidth: 2,
    borderColor: theme.border,
    borderRadius: RADIUS.lg,
    borderStyle: 'dashed',
  },
  addPaymentText: {
    fontSize: SIZES.md,
    color: theme.primary,
    marginLeft: SPACING.sm,
  },

  // Address Section
  addressCard: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.light,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  addressLabel: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
  },
  addressText: {
    fontSize: SIZES.md,
    color: theme.text,
    marginBottom: SPACING.sm,
    lineHeight: 20,
  },
  addressPhone: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
  },
  addAddressBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    borderWidth: 2,
    borderColor: theme.border,
    borderRadius: RADIUS.lg,
    borderStyle: 'dashed',
  },
  addAddressText: {
    fontSize: SIZES.md,
    color: theme.primary,
    marginLeft: SPACING.sm,
  },

  // Default Badge
  defaultBadge: {
    backgroundColor: theme.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  defaultBadgeText: {
    fontSize: SIZES.xs,
    color: theme.textPrimary,
    fontWeight: '600',
  },
});

