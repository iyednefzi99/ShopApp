import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  AccessibilityInfo,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import {
  SIZES,
  SHADOWS,
  RADIUS,
  SPACING,
  TOUCH_TARGET,
} from '../constants/theme';

const ROTATING_WORDS = ['tendance', 'uniques', 'élégants', 'abordables'];
const ROTATE_INTERVAL = 2600;
// react-native-web has no native animation driver.
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export default function HeroSection({ onExplore, onFavorites }) {
  const { currentTheme } = useTheme();
  const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);
  const [wordIndex, setWordIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(!!enabled);
    });
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion
    );
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (reduceMotion) {
        setWordIndex((i) => (i + 1) % ROTATING_WORDS.length);
        return;
      }
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -14,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(() => {
        setWordIndex((i) => (i + 1) % ROTATING_WORDS.length);
        translateY.setValue(14);
        Animated.parallel([
          Animated.spring(translateY, {
            toValue: 0,
            damping: 14,
            stiffness: 160,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 180,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]).start();
      });
    }, ROTATE_INTERVAL);
    return () => clearInterval(timer);
  }, [reduceMotion, translateY, opacity]);

  return (
    <LinearGradient
      colors={currentTheme.gradientPrimary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={styles.badge}>
        <Ionicons name="sparkles" size={13} color={currentTheme.textPrimary} />
        <Text style={styles.badgeText}>Nouvelle collection</Text>
      </View>

      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel="Des produits tendance, uniques, élégants et abordables, livrés chez vous"
      >
        <Text style={styles.title}>Des produits</Text>
        <View style={styles.rotatingLine} importantForAccessibility="no-hide-descendants">
          <Animated.Text
            style={[styles.rotatingWord, { opacity, transform: [{ translateY }] }]}
            numberOfLines={1}
          >
            {ROTATING_WORDS[wordIndex]}
          </Animated.Text>
        </View>
        <Text style={styles.subtitle}>
          Découvrez notre sélection et faites-vous livrer en quelques clics.
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={onExplore}
          accessibilityRole="button"
          accessibilityLabel="Explorer les catégories"
        >
          <Text style={styles.primaryBtnText}>Explorer</Text>
          <Ionicons name="arrow-forward" size={15} color={currentTheme.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={onFavorites}
          accessibilityRole="button"
          accessibilityLabel="Voir mes favoris"
        >
          <Ionicons name="heart-outline" size={15} color={currentTheme.textPrimary} />
          <Text style={styles.secondaryBtnText}>Favoris</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const getStyles = (theme) => StyleSheet.create({
  hero: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.xxl,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: RADIUS.round,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  badgeText: {
    color: theme.textPrimary,
    fontSize: SIZES.xs,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: theme.textPrimary,
    textAlign: 'center',
  },
  rotatingLine: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rotatingWord: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: theme.accentLight,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: SIZES.sm,
    color: theme.textPrimary,
    opacity: 0.9,
    textAlign: 'center',
    marginTop: SPACING.sm,
    maxWidth: 280,
    alignSelf: 'center',
  },
  actions: {
    flexDirection: 'row',
    marginTop: SPACING.xxl,
    gap: SPACING.md,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: theme.surface,
    borderRadius: RADIUS.round,
    paddingHorizontal: SPACING.xxl,
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  primaryBtnText: {
    color: theme.primary,
    fontSize: SIZES.sm,
    fontWeight: 'bold',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: RADIUS.round,
    paddingHorizontal: SPACING.xxl,
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: theme.textPrimary,
    fontSize: SIZES.sm,
    fontWeight: 'bold',
  },
});
