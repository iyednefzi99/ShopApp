import React from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES, SHADOWS, RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';

export default function SettingsScreen({ navigation }) {
  const { isDarkMode, toggleTheme, currentTheme } = useTheme();
  // Settings live in UserContext so the notifications toggle really gates the
  // toasts (ToastContext reads the same object) and survives an app restart.
  const { settings, updateSettings, logout } = useUser();

  const styles = getStyles(currentTheme);

  const handleToggle = (key, value) => {
    updateSettings({ [key]: value });
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ? Vos données locales (commandes, favoris, adresses) seront effacées.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.popToTop();
          },
        },
      ]
    );
  };

  // The visible text is hidden from assistive tech and the same wording is put on
  // the control itself, so the row is announced once ("Notifications, activé").
  const SettingRow = ({ icon, label, control }) => (
    <View style={styles.settingRow}>
      <View
        style={styles.rowLabelGroup}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Ionicons name={icon} size={20} color={currentTheme.textSecondary} />
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      {control}
    </View>
  );

  const ActionLink = ({ icon, title, subtitle, onPress }) => (
    <TouchableOpacity
      style={styles.actionLink}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
    >
      <View style={styles.rowLabelGroup}>
        <Ionicons name={icon} size={20} color={currentTheme.textSecondary} />
        <View>
          <Text style={styles.actionLinkTitle}>{title}</Text>
          {subtitle && <Text style={styles.actionLinkSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={currentTheme.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: currentTheme.background }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">Paramètres</Text>
        <Text style={styles.subtitle}>Personnalisez votre expérience ShopApp</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">Préférences</Text>
        <View style={styles.card}>
          <SettingRow
            icon="notifications-outline"
            label="Notifications"
            control={
              <Switch
                trackColor={{ false: currentTheme.border, true: currentTheme.primary }}
                thumbColor={settings.notifications ? currentTheme.surface : currentTheme.background}
                value={settings.notifications}
                onValueChange={(value) => handleToggle('notifications', value)}
                accessibilityLabel="Notifications"
              />
            }
          />
          <SettingRow
            icon="moon-outline"
            label="Mode sombre"
            control={
              <Switch
                trackColor={{ false: currentTheme.border, true: currentTheme.primary }}
                thumbColor={isDarkMode ? currentTheme.surface : currentTheme.background}
                value={isDarkMode}
                onValueChange={toggleTheme}
                accessibilityLabel="Mode sombre"
              />
            }
          />
          <SettingRow
            icon="mail-unread-outline"
            label="Newsletter"
            control={
              <Switch
                trackColor={{ false: currentTheme.border, true: currentTheme.primary }}
                thumbColor={settings.newsletter ? currentTheme.surface : currentTheme.background}
                value={settings.newsletter}
                onValueChange={(value) => handleToggle('newsletter', value)}
                accessibilityLabel="Newsletter"
              />
            }
          />
          <SettingRow
            icon="finger-print-outline"
            label="Connexion biométrique"
            control={
              <Switch
                trackColor={{ false: currentTheme.border, true: currentTheme.primary }}
                thumbColor={settings.biometric ? currentTheme.surface : currentTheme.background}
                value={settings.biometric}
                onValueChange={(value) => handleToggle('biometric', value)}
                accessibilityLabel="Connexion biométrique"
              />
            }
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">À propos</Text>
        <View style={styles.card}>
          <ActionLink
            icon="phone-portrait-outline"
            title="Version de l'application"
            subtitle="v2.1.0"
            onPress={() => Alert.alert('À propos', 'Version 2.1.0 - Dernière')}
          />
          <ActionLink
            icon="globe-outline"
            title="Langue"
            subtitle="Français"
            onPress={() => Alert.alert('Langue', 'Sélectionner une langue')}
          />
          <ActionLink
            icon="star-outline"
            title="Évaluer l'application"
            subtitle="Nous aider à nous améliorer"
            onPress={() => Alert.alert('Évaluation', 'Merci! Évaluez sur l\'App Store')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">Support</Text>
        <View style={styles.card}>
          <ActionLink
            icon="chatbubble-ellipses-outline"
            title="Support client"
            subtitle="Nous contacter"
            onPress={() => Alert.alert('Support', 'Chat avec notre équipe')}
          />
          <ActionLink
            icon="help-circle-outline"
            title="FAQ"
            subtitle="Questions fréquentes"
            onPress={() => Alert.alert('FAQ', 'Accès aux questions fréquentes')}
          />
          <ActionLink
            icon="mail-outline"
            title="Nous envoyer un email"
            subtitle="support@shopapp.tn"
            onPress={() => Alert.alert('Email', 'support@shopapp.tn')}
          />
          <ActionLink
            icon="bug-outline"
            title="Signaler un problème"
            subtitle="Feedback et bugs"
            onPress={() => Alert.alert('Feedback', 'Formulaire de rapport de bug')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">Légal</Text>
        <View style={styles.card}>
          <ActionLink
            icon="document-text-outline"
            title="Conditions d'utilisation"
            subtitle="Nos termes et conditions"
            onPress={() => Alert.alert('Conditions', 'Affichage des conditions d\'utilisation')}
          />
          <ActionLink
            icon="lock-closed-outline"
            title="Politique de confidentialité"
            subtitle="Comment nous protégeons vos données"
            onPress={() => Alert.alert('Confidentialité', 'Politique de confidentialité')}
          />
          <ActionLink
            icon="browsers-outline"
            title="Politique des cookies"
            subtitle="Gestion des cookies"
            onPress={() => Alert.alert('Cookies', 'Gestion des cookies et traceurs')}
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        accessibilityRole="button"
        accessibilityLabel="Déconnexion"
      >
        <View style={styles.logoutContent}>
          <Ionicons name="log-out-outline" size={18} color={currentTheme.error} />
          <Text style={styles.logoutText}>Déconnexion</Text>
        </View>
      </TouchableOpacity>

      <Text style={styles.footer}>ShopApp © 2024 • Tous droits réservés</Text>
      <View style={styles.spacer} />
    </ScrollView>
  );
}

const getStyles = (currentTheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: currentTheme.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  header: {
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.xs,
  },
  title: {
    fontSize: SIZES.xxxl,
    fontWeight: '700',
    color: currentTheme.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: SIZES.md,
    color: currentTheme.textMuted,
    lineHeight: 22,
  },
  section: {
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: '700',
    color: currentTheme.text,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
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
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: currentTheme.border,
  },
  rowLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flexShrink: 1,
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
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: currentTheme.border,
  },
  actionLinkTitle: {
    fontSize: SIZES.md,
    color: currentTheme.text,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  actionLinkSubtitle: {
    fontSize: SIZES.xs,
    color: currentTheme.textMuted,
    marginTop: SPACING.xs,
  },
  chevron: {
    fontSize: SIZES.lg,
    color: currentTheme.textMuted,
    marginLeft: SPACING.md,
    fontWeight: '300',
  },
  logoutButton: {
    backgroundColor: currentTheme.error + '20',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  logoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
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
    marginBottom: SPACING.xl,
  },
  spacer: {
    height: 20,
  },
});
