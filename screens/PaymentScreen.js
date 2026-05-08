import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useUser } from '../context/UserContext';

export default function PaymentScreen() {
    const { paymentMethods } = useUser();
    const [cards, setCards] = useState(paymentMethods);
    const defaultCard = cards.find(card => card.default)?.id || 1;

    const handleDelete = (id) => {
        Alert.alert('Supprimer', 'Êtes-vous sûr?', [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Supprimer',
                style: 'destructive',
                onPress: () => setCards(cards.filter(c => c.id !== id)),
            },
        ]);
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>💳 Mes Moyens de Paiement</Text>

            {cards.map((card) => (
                <View key={card.id} style={styles.cardContainer}>
                    <View style={[styles.card, defaultCard === card.id && styles.defaultCard]}>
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
                    >
                        <Text style={styles.deleteText}>🗑️ Supprimer</Text>
                    </TouchableOpacity>
                </View>
            ))}

            <TouchableOpacity style={styles.addButton}>
                <Text style={styles.addButtonText}>➕ Ajouter une carte</Text>
            </TouchableOpacity>

            <View style={styles.spacer} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    title: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 16,
    },
    cardContainer: {
        marginBottom: 16,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        padding: 20,
        ...SHADOWS.small,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
    },
    defaultCard: {
        backgroundColor: `${COLORS.primary}10`,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    cardType: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        color: COLORS.text,
    },
    defaultBadge: {
        backgroundColor: `${COLORS.primary}30`,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: RADIUS.md,
    },
    defaultBadgeText: {
        fontSize: SIZES.xs,
        color: COLORS.primary,
        fontWeight: '600',
    },
    cardNumber: {
        fontSize: SIZES.lg,
        fontWeight: '600',
        color: COLORS.text,
        letterSpacing: 2,
        marginBottom: 16,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    label: {
        fontSize: SIZES.xs,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    cardHolder: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: COLORS.text,
    },
    expiry: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: COLORS.text,
    },
    deleteButton: {
        backgroundColor: '#EF444415',
        borderRadius: RADIUS.lg,
        paddingVertical: 10,
        alignItems: 'center',
        marginTop: 8,
    },
    deleteText: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: '#EF4444',
    },
    addButton: {
        backgroundColor: `${COLORS.primary}15`,
        borderRadius: RADIUS.lg,
        paddingVertical: 14,
        alignItems: 'center',
        marginBottom: 20,
    },
    addButtonText: {
        fontSize: SIZES.md,
        fontWeight: '600',
        color: COLORS.primary,
    },
    spacer: {
        height: 20,
    },
});
