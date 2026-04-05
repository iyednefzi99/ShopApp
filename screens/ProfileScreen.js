import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useUser } from '../context/UserContext';

export default function ProfileScreen({ navigation }) {
  const { user, orders, favorites } = useUser();
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.avatar}</Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        {user.member && (
          <View style={styles.memberBadge}>
            <Text style={styles.memberBadgeText}>⭐ Membre Premium</Text>
          </View>
        )}
        <Text style={styles.meta}>📍 {user.ville}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.email}>{user.phone}</Text>
        <Text style={styles.joinDate}>Membre depuis {user.joinDate}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{orders.length}</Text>
          <Text style={styles.statLabel}>Commandes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{favorites.length}</Text>
          <Text style={styles.statLabel}>Favoris</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Points</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mes Données</Text>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('EditProfile')}>
          <Text style={styles.actionIcon}>✏️</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Modifier le profil</Text>
            <Text style={styles.actionDesc}>Mettre à jour vos informations</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Orders')}>
          <Text style={styles.actionIcon}>📦</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Mes commandes</Text>
            <Text style={styles.actionDesc}>Voir l'historique</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Favorites')}>
          <Text style={styles.actionIcon}>❤️</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Mes favoris</Text>
            <Text style={styles.actionDesc}>{favorites.length} produit{favorites.length > 1 ? 's' : ''}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Payment')}>
          <Text style={styles.actionIcon}>💳</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Moyens de paiement</Text>
            <Text style={styles.actionDesc}>Gérer vos cartes</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.actionButtonLast]} onPress={() => navigation.navigate('Addresses')}>
          <Text style={styles.actionIcon}>🎁</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.actionTitle}>Adresses de livraison</Text>
            <Text style={styles.actionDesc}>Gérer vos adresses</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Settings Link */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.settingsIcon}>⚙️</Text>
          <Text style={styles.settingsText}>Paramètres</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    ...SHADOWS.medium,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
  },
  name: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  memberBadge: {
    backgroundColor: `${COLORS.primary}15`,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.lg,
    marginBottom: 12,
  },
  memberBadgeText: {
    fontSize: SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  meta: {
    fontSize: SIZES.md,
    color: COLORS.text,
    marginBottom: 6,
  },
  email: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  joinDate: {
    fontSize: SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  statNumber: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
    marginLeft: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 8,
    ...SHADOWS.small,
  },
  actionButtonLast: {
    marginBottom: 0,
  },
  actionIcon: {
    fontSize: SIZES.xl,
    marginRight: 12,
  },
  actionTitle: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  actionDesc: {
    fontSize: SIZES.xs,
    color: COLORS.textSecondary,
  },
  chevron: {
    fontSize: SIZES.lg,
    color: COLORS.textSecondary,
    marginLeft: 12,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    marginBottom: 12,
  },
  settingsIcon: {
    fontSize: SIZES.lg,
    marginRight: 8,
  },
  settingsText: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  spacer: {
    height: 20,
  },
});
