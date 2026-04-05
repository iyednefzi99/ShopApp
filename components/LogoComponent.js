import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

/**
 * 🏪 Logo Component
 * Composant réutilisable pour afficher le logo avec le nom de l'app
 * Utilisé dans les headers et autres sections
 */

export const LogoSmall = ({ size = 'small' }) => {
    const logoSize = size === 'small' ? 28 : size === 'medium' ? 40 : 56;

    return (
        <View style={styles.smallContainer}>
            <Image
                source={require('../assets/icon.png')}
                style={[styles.logo, { width: logoSize, height: logoSize }]}
            />
        </View>
    );
};

export const LogoHeader = ({ showText = true, color = COLORS.primary }) => {
    return (
        <View style={styles.headerContainer}>
            <Image
                source={require('../assets/icon.png')}
                style={styles.headerLogo}
            />
            {showText && (
                <Text style={[styles.appName, { color }]}>ShopApp</Text>
            )}
        </View>
    );
};

export const LogoLarge = () => {
    return (
        <View style={styles.largeContainer}>
            <Image
                source={require('../assets/icon.png')}
                style={styles.largeLogo}
            />
            <Text style={styles.largeAppName}>ShopApp</Text>
            <Text style={styles.tagline}>Votre boutique en ligne préférée</Text>
        </View>
    );
};

const styles = StyleSheet.create({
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
        paddingHorizontal: 12,
    },
    headerLogo: {
        width: 28,
        height: 28,
        resizeMode: 'contain',
        marginRight: 8,
    },
    appName: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        letterSpacing: 0.3,
    },

    largeContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    largeLogo: {
        width: 80,
        height: 80,
        resizeMode: 'contain',
        marginBottom: 16,
    },
    largeAppName: {
        fontSize: SIZES.xxxl,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    tagline: {
        fontSize: SIZES.md,
        color: COLORS.textSecondary,
        fontStyle: 'italic',
    },
});

export default LogoHeader;
