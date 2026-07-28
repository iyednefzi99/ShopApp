import React, { useMemo } from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { SIZES, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

export const LogoSmall = ({ size = 'small' }) => {
    const { currentTheme } = useTheme();
    const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);
    const logoSize = size === 'small' ? 28 : size === 'medium' ? 40 : 56;

    return (
        <View style={styles.smallContainer}>
            <Image
                source={require('../assets/icon.png')}
                style={[styles.logo, { width: logoSize, height: logoSize }]}
                accessibilityRole="image"
                accessibilityLabel="Logo ShopApp"
            />
        </View>
    );
};

export const LogoHeader = ({ showText = true, color }) => {
    const { currentTheme } = useTheme();
    const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);

    return (
        <View style={styles.headerContainer}>
            <Image
                source={require('../assets/icon.png')}
                style={styles.headerLogo}
                accessibilityElementsHidden
                importantForAccessibility="no"
            />
            {showText && (
                <Text style={[styles.appName, { color: color ?? currentTheme.primary }]}>
                    ShopApp
                </Text>
            )}
        </View>
    );
};

export const LogoLarge = () => {
    const { currentTheme } = useTheme();
    const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);

    return (
        <View style={styles.largeContainer}>
            <Image
                source={require('../assets/icon.png')}
                style={styles.largeLogo}
                accessibilityElementsHidden
                importantForAccessibility="no"
            />
            <Text style={styles.largeAppName}>ShopApp</Text>
            <Text style={styles.tagline}>Votre boutique en ligne préférée</Text>
        </View>
    );
};

const getStyles = (theme) => StyleSheet.create({
    smallContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        resizeMode: 'contain',
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SPACING.md,
    },
    headerLogo: {
        width: 28,
        height: 28,
        resizeMode: 'contain',
        marginRight: SPACING.sm,
    },
    appName: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    largeContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: SPACING.xxxxl,
    },
    largeLogo: {
        width: 80,
        height: 80,
        resizeMode: 'contain',
        marginBottom: SPACING.lg,
    },
    largeAppName: {
        fontSize: SIZES.xxxl,
        fontWeight: '700',
        color: theme.primary,
        marginBottom: SPACING.sm,
        letterSpacing: 0.5,
    },
    tagline: {
        fontSize: SIZES.md,
        color: theme.textSecondary,
        fontStyle: 'italic',
    },
});

export default LogoHeader;
