/**
 * ⚙️ SettingsScreen - Écran des paramètres
 * Gestion des préférences utilisateur: thème, notifications, sécurité
 * Interface pour basculer entre mode sombre/clair
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

export default function SettingsScreen() {
  // ============================================
  // CONTEXTES ET ÉTATS
  // ============================================
  const { isDarkMode, toggleTheme, currentTheme } = useTheme(); // Gestion du thème

  // État des paramètres utilisateur
  const [settings, setSettings] = useState({
    notifications: true,    // Notifications push
    newsletter: false,      // Newsletter par email
    biometric: true,        // Authentification biométrique
  });

  // Styles dynamiques selon le thème
  const styles = getStyles(currentTheme);

  // ============================================
  // GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================

  // Basculer un paramètre (notifications, newsletter, etc.)
  const handleToggle = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  // Gestion de la déconnexion
  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: () => {
            // Handle logout
          },
        },
      ]
    );
  };

  const SettingRow = ({ icon, label, control }) => (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{icon} {label}</Text>
      {control}
    </View>
  );

  const ActionLink = ({ icon, title, subtitle, onPress }) => (
    <TouchableOpacity style={styles.actionLink} onPress={onPress}>
      <View>
        <Text style={styles.actionLinkTitle}>{icon} {title}</Text>
        {subtitle && <Text style={styles.actionLinkSubtitle}>{subtitle}</Text>}
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: currentTheme.background }]} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Paramètres</Text>
        <Text style={styles.subtitle}>Personnalisez votre expérience ShopApp</Text>
      </View>

      {/* Preferences Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Préférences</Text>
        <View style={styles.card}>
          <SettingRow
            icon="🔔"
            label="Notifications"
            control={
              <Switch
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={settings.notifications ? COLORS.surface : COLORS.background}
                value={settings.notifications}
                onValueChange={(value) => handleToggle('notifications', value)}
              />
            }
          />
          <SettingRow
            icon="🌙"
            label="Mode sombre"
            control={
              <Switch
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={isDarkMode ? COLORS.surface : COLORS.background}
                value={isDarkMode}
                onValueChange={toggleTheme}
              />
            }
          />
        </View>
      </View>

      {/* App Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ À propos</Text>
        <View style={styles.card}>
          <ActionLink
            icon="📱"
            title="Version de l'application"
            subtitle="v2.1.0"
            onPress={() => Alert.alert('À propos', 'Version 2.1.0 - Dernière')}
          />
          <ActionLink
            icon="🌐"
            title="Langue"
            subtitle="Français"
            onPress={() => Alert.alert('Langue', 'Sélectionner une langue')}
          />
          <ActionLink
            icon="⭐"
            title="Évaluer l'application"
            subtitle="Nous aider à nous améliorer"
            onPress={() => Alert.alert('Évaluation', 'Merci! Évaluez sur l\'App Store')}
          />
        </View>
      </View>

      {/* Support Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📞 Support</Text>
        <View style={styles.card}>
          <ActionLink
            icon="💬"
            title="Support client"
            subtitle="Nous contacter"
            onPress={() => Alert.alert('Support', 'Chat avec notre équipe')}
          />
          <ActionLink
            icon="❓"
            title="FAQ"
            subtitle="Questions fréquentes"
            onPress={() => Alert.alert('FAQ', 'Accès aux questions fréquentes')}
          />
          <ActionLink
            icon="📧"
            title="Nous envoyer un email"
            subtitle="support@shopapp.tn"
            onPress={() => Alert.alert('Email', 'support@shopapp.tn')}
          />
          <ActionLink
            icon="🐛"
            title="Signaler un problème"
            subtitle="Feedback et bugs"
            onPress={() => Alert.alert('Feedback', 'Formulaire de rapport de bug')}
          />
        </View>
      </View>

      {/* Legal Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚖️ Légal</Text>
        <View style={styles.card}>
          <ActionLink
            icon="📄"
            title="Conditions d'utilisation"
            subtitle="Nos termes et conditions"
            onPress={() => Alert.alert('Conditions', 'Affichage des conditions d\'utilisation')}
          />
          <ActionLink
            icon="🔐"
            title="Politique de confidentialité"
            subtitle="Comment nous protégeons vos données"
            onPress={() => Alert.alert('Confidentialité', 'Politique de confidentialité')}
          />
          <ActionLink
            icon="🍪"
            title="Politique des cookies"
            subtitle="Gestion des cookies"
            onPress={() => Alert.alert('Cookies', 'Gestion des cookies et traceurs')}
          />
        </View>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>⏏️ Déconnexion</Text>
      </TouchableOpacity>

      {/* Footer */}
      <Text style={styles.footer}>ShopApp © 2024 • Tous droits réservés</Text>
      <View style={styles.spacer} />
    </ScrollView>
  );
}

const getStyles = (currentTheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: currentTheme.background,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  header: {
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: SIZES.xxxl,
    fontWeight: '700',
    color: currentTheme.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: SIZES.md,
    color: currentTheme.textMuted,
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: '700',
    color: currentTheme.text,
    marginBottom: 12,
    marginLeft: 4,
  },
  card: {
    backgroundColor: currentTheme.surface,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: currentTheme.border,
  },
  settingLabel: {
    fontSize: SIZES.md,
    color: currentTheme.text,
    fontWeight: '500',
  },
  actionLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: currentTheme.border,
  },
  actionLinkTitle: {
    fontSize: SIZES.md,
    color: currentTheme.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  actionLinkSubtitle: {
    fontSize: SIZES.xs,
    color: currentTheme.textMuted,
    marginTop: 2,
  },
  chevron: {
    fontSize: SIZES.lg,
    color: currentTheme.textMuted,
    marginLeft: 12,
    fontWeight: '300',
  },
  logoutButton: {
    backgroundColor: currentTheme.error + '20',
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  logoutText: {
    fontSize: SIZES.md,
    color: currentTheme.error,
    fontWeight: '600',
  },
  footer: {
    fontSize: SIZES.xs,
    color: currentTheme.textMuted,
    textAlign: 'center',
    marginBottom: 20,
  },
  spacer: {
    height: 20,
  },
});
