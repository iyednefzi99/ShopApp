import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES, SHADOWS, RADIUS, TOUCH_TARGET, SPACING } from '../constants/theme';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';

export default function PaymentScreen() {
    // Read straight from the context: a local copy would drop the AsyncStorage
    // persistence and miss the async initial load.
    const { paymentMethods: cards, removePaymentMethod, addPaymentMethod, user } = useUser();
    const { currentTheme } = useTheme();
    const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);
    const defaultCard = cards.find(card => card.default)?.id;

    // Demo app: no real payment form, so "add" creates a sample card.
    const handleAdd = () => {
        const last4 = String(Math.floor(1000 + Math.random() * 9000));
        addPaymentMethod({
            number: `•••• •••• •••• ${last4}`,
            holder: user?.name || 'Titulaire',
            expiry: '09/28',
            type: Math.random() < 0.5 ? 'Mastercard' : 'Visa',
        });
    };

    const handleDelete = (id) => {
        Alert.alert('Supprimer', 'Êtes-vous sûr de vouloir supprimer cette carte ?', [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Supprimer',
                style: 'destructive',
                onPress: () => removePaymentMethod(id),
            },
        ]);
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.titleRow}>
                <Ionicons name="card-outline" size={22} color={currentTheme.primary} />
                <Text style={styles.title} accessibilityRole="header">Mes Moyens de Paiement</Text>
            </View>

            {cards.map((card) => (
                <View key={card.id} style={styles.cardContainer}>
                    {/* Grouped: the masked number (•••• •••• •••• 4242) is read
                        bullet-by-bullet if each Text is its own element. */}
                    <View
                        style={[styles.card, defaultCard === card.id && styles.defaultCard]}
                        accessible
                        accessibilityLabel={[
                            card.type,
                            `se terminant par ${card.number.slice(-4)}`,
                            `titulaire ${card.holder}`,
                            `expire le ${card.expiry}`,
                            defaultCard === card.id ? 'carte par défaut' : null,
                        ].filter(Boolean).join(', ')}
                    >
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardType}>{card.type}</Text>
                            {defaultCard === card.id && (
                                <View style={styles.defaultBadge}>
                                    <Text style={styles.defaultBadgeText}>Par défaut</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.cardNumber}>{card.number}</Text>
                        <View style={styles.cardFooter}>
                            <View>
                                <Text style={styles.label}>Titulaire</Text>
                                <Text style={styles.cardHolder}>{card.holder}</Text>
                            </View>
                            <View>
                                <Text style={styles.label}>Expiration</Text>
                                <Text style={styles.expiry}>{card.expiry}</Text>
                            </View>
                        </View>
                    </View>
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDelete(card.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Supprimer la carte ${card.type} se terminant par ${card.number.slice(-4)}`}
                    >
                        <Ionicons name="trash-outline" size={16} color={currentTheme.error} />
                        <Text style={styles.deleteText}>Supprimer</Text>
                    </TouchableOpacity>
                </View>
            ))}

            <TouchableOpacity
                style={styles.addButton}
                onPress={handleAdd}
                accessibilityRole="button"
                accessibilityLabel="Ajouter une carte"
            >
                <Ionicons name="add-outline" size={20} color={currentTheme.primary} />
                <Text style={styles.addButtonText}>Ajouter une carte</Text>
            </TouchableOpacity>

            <View style={styles.spacer} />
        </ScrollView>
    );
}

const getStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: theme.text,
    },
    cardContainer: {
        marginBottom: SPACING.lg,
    },
    card: {
        backgroundColor: theme.surface,
        borderRadius: RADIUS.lg,
        padding: SPACING.xl,
        ...SHADOWS.small,
        borderLeftWidth: 4,
        borderLeftColor: theme.primary,
    },
    defaultCard: {
        backgroundColor: `${theme.primary}10`,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    cardType: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        color: theme.text,
    },
    defaultBadge: {
        backgroundColor: `${theme.primary}30`,
        paddingVertical: SPACING.xs,
        paddingHorizontal: SPACING.sm,
        borderRadius: RADIUS.md,
    },
    defaultBadgeText: {
        fontSize: SIZES.xs,
        color: theme.primary,
        fontWeight: '600',
    },
    cardNumber: {
        fontSize: SIZES.lg,
        fontWeight: '600',
        color: theme.text,
        letterSpacing: 2,
        marginBottom: SPACING.lg,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    label: {
        fontSize: SIZES.xs,
        color: theme.textSecondary,
        marginBottom: SPACING.xs,
    },
    cardHolder: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: theme.text,
    },
    expiry: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: theme.text,
    },
    deleteButton: {
        flexDirection: 'row',
        gap: SPACING.sm,
        backgroundColor: `${theme.error}15`,
        borderRadius: RADIUS.lg,
        paddingVertical: SPACING.md,
        minHeight: TOUCH_TARGET,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SPACING.sm,
    },
    deleteText: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: theme.error,
    },
    addButton: {
        flexDirection: 'row',
        gap: SPACING.sm,
        backgroundColor: `${theme.primary}15`,
        borderRadius: RADIUS.lg,
        paddingVertical: SPACING.lg,
        minHeight: TOUCH_TARGET,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.xl,
    },
    addButtonText: {
        fontSize: SIZES.md,
        fontWeight: '600',
        color: theme.primary,
    },
    spacer: {
        height: 20,
    },
});
