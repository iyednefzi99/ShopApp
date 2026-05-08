import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useUser } from '../context/UserContext';

export default function AddressesScreen() {
    const { addresses } = useUser();
    const [addressesList, setAddressesList] = useState(addresses);

    const handleDelete = (id) => {
        Alert.alert('Supprimer', 'Êtes-vous sûr de vouloir supprimer cette adresse?', [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Supprimer',
                style: 'destructive',
                onPress: () => setAddressesList(addressesList.filter(a => a.id !== id)),
            },
        ]);
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>📍 Mes Adresses</Text>

            {addressesList.map((addr) => (
                <View key={addr.id} style={styles.addressCard}>
                    <View style={styles.addressHeader}>
                        <View>
                            <Text style={styles.label}>{addr.label}</Text>
                            {addr.default && (
                                <View style={styles.defaultBadge}>
                                    <Text style={styles.defaultBadgeText}>Adresse par défaut</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.chevron}>›</Text>
                    </View>

                    <Text style={styles.addressText}>{addr.address}</Text>
                    <Text style={styles.phoneText}>📞 {addr.phone}</Text>

                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.editButton}>
                            <Text style={styles.editButtonText}>✏️ Modifier</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => handleDelete(addr.id)}
                        >
                            <Text style={styles.deleteButtonText}>🗑️ Supprimer</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}

            <TouchableOpacity style={styles.addButton}>
                <Text style={styles.addButtonText}>➕ Ajouter une adresse</Text>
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
    addressCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        padding: 16,
        marginBottom: 12,
        ...SHADOWS.small,
    },
    addressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    label: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 6,
    },
    defaultBadge: {
        backgroundColor: `${COLORS.primary}20`,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: RADIUS.md,
    },
    defaultBadgeText: {
        fontSize: SIZES.xs,
        color: COLORS.primary,
        fontWeight: '600',
    },
    chevron: {
        fontSize: SIZES.lg,
        color: COLORS.textSecondary,
    },
    addressText: {
        fontSize: SIZES.md,
        color: COLORS.text,
        marginBottom: 6,
        lineHeight: 20,
    },
    phoneText: {
        fontSize: SIZES.sm,
        color: COLORS.textSecondary,
        marginBottom: 12,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    editButton: {
        flex: 1,
        backgroundColor: `${COLORS.primary}15`,
        borderRadius: RADIUS.lg,
        paddingVertical: 10,
        alignItems: 'center',
    },
    editButtonText: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: COLORS.primary,
    },
    deleteButton: {
        flex: 1,
        backgroundColor: '#EF444415',
        borderRadius: RADIUS.lg,
        paddingVertical: 10,
        alignItems: 'center',
    },
    deleteButtonText: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: '#EF4444',
    },
    addButton: {
        backgroundColor: `${COLORS.primary}15`,
        borderRadius: RADIUS.lg,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 12,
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
