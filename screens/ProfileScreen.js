import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES, SHADOWS, RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';

export default function ProfileScreen({ navigation }) {
  const { user, orders, favorites } = useUser();
  const { currentTheme } = useTheme();
  const styles = getStyles(currentTheme);

  // `user` is briefly null while the context reloads (first launch, logout).
  if (!user) {
    return <View style={styles.container} />;
  }

  const actions = [
    {
      icon: 'create-outline',
      title: 'Modifier le profil',
      desc: 'Mettre à jour vos informations',
      screen: 'EditProfile',
      a11y: 'Modifier le profil, mettre à jour vos informations',
    },
    {
      icon: 'cube-outline',
      title: 'Mes commandes',
      desc: "Voir l'historique",
      screen: 'Orders',
      a11y: "Mes commandes, voir l'historique",
    },
    {
      icon: 'heart-outline',
      title: 'Mes favoris',
      desc: `${favorites.length} produit${favorites.length > 1 ? 's' : ''}`,
      screen: 'Favorites',
      a11y: `Mes favoris, ${favorites.length} produit${favorites.length > 1 ? 's' : ''}`,
    },
    {
      icon: 'card-outline',
      title: 'Moyens de paiement',
      desc: 'Gérer vos cartes',
      screen: 'Payment',
      a11y: 'Moyens de paiement, gérer vos cartes',
    },
    {
      icon: 'location-outline',
      title: 'Adresses de livraison',
      desc: 'Gérer vos adresses',
      screen: 'Addresses',
      a11y: 'Adresses de livraison, gérer vos adresses',
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.avatar}</Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        {user.member && (
          <View style={styles.memberBadge} accessible accessibilityLabel="Membre Premium">
            <Ionicons name="star" size={13} color={currentTheme.primary} />
            <Text style={styles.memberBadgeText}>Membre Premium</Text>
          </View>
        )}
        <View style={styles.metaRow} accessible accessibilityLabel={`Ville : ${user.ville}`}>
          <Ionicons name="location-outline" size={15} color={currentTheme.textSecondary} />
          <Text style={styles.meta}>{user.ville}</Text>
        </View>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.email}>{user.phone}</Text>
        <Text style={styles.joinDate}>Membre depuis {user.joinDate}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard} accessible accessibilityLabel={`${orders.length} commandes`}>
          <Text style={styles.statNumber}>{orders.length}</Text>
          <Text style={styles.statLabel}>Commandes</Text>
        </View>
        <View style={styles.statCard} accessible accessibilityLabel={`${favorites.length} favoris`}>
          <Text style={styles.statNumber}>{favorites.length}</Text>
          <Text style={styles.statLabel}>Favoris</Text>
        </View>
        <View style={styles.statCard} accessible accessibilityLabel="0 point">
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Points</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">Mes Données</Text>
        {actions.map((action, index) => (
          <TouchableOpacity
            key={action.screen}
            style={[styles.actionButton, index === actions.length - 1 && styles.actionButtonLast]}
            onPress={() => navigation.navigate(action.screen)}
            accessibilityRole="button"
            accessibilityLabel={action.a11y}
          >
            <View style={styles.actionIconCircle}>
              <Ionicons name={action.icon} size={18} color={currentTheme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionDesc}>{action.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={currentTheme.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Settings Link */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Settings')}
          accessibilityRole="button"
          accessibilityLabel="Paramètres"
        >
          <Ionicons name="settings-outline" size={18} color={currentTheme.primary} style={styles.settingsIcon} />
          <Text style={styles.settingsText}>Paramètres</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  headerCard: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOWS.medium,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  avatarText: {
    color: '#fff',
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
  },
  name: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: theme.text,
    marginBottom: SPACING.sm,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: `${theme.primary}15`,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  memberBadgeText: {
    fontSize: SIZES.sm,
    color: theme.primary,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  meta: {
    fontSize: SIZES.md,
    color: theme.text,
  },
  email: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    marginBottom: SPACING.xs,
  },
  joinDate: {
    fontSize: SIZES.xs,
    color: theme.textSecondary,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxl,
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  statNumber: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: theme.primary,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: SIZES.xs,
    color: theme.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: '700',
    color: theme.text,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  actionButtonLast: {
    marginBottom: 0,
  },
  actionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${theme.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  actionTitle: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
    marginBottom: SPACING.xs,
  },
  actionDesc: {
    fontSize: SIZES.xs,
    color: theme.textSecondary,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${theme.primary}15`,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.md,
  },
  settingsIcon: {
    marginRight: SPACING.sm,
  },
  settingsText: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.primary,
  },
  spacer: {
    height: 20,
  },
});
