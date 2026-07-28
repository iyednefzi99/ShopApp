import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES, SHADOWS, RADIUS, TOUCH_TARGET, SPACING } from '../constants/theme';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';

export default function AddressesScreen() {
    // Read straight from the context: a local copy would drop the AsyncStorage
    // persistence and miss the async initial load.
    const { addresses: addressesList, removeAddress, addAddress, user } = useUser();
    const { currentTheme } = useTheme();
    const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);

    // Demo app: no address form, so "add" creates a sample secondary address.
    const handleAdd = () => {
        addAddress({
            label: addressesList.some(a => a.label === 'Bureau') ? 'Autre' : 'Bureau',
            address: `${10 + addressesList.length} Avenue Habib Bourguiba, ${user?.ville || 'Tunis'} 1001`,
            phone: user?.phone || '+216 90 000 000',
        });
    };

    const handleDelete = (id) => {
        Alert.alert('Supprimer', 'Êtes-vous sûr de vouloir supprimer cette adresse ?', [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Supprimer',
                style: 'destructive',
                onPress: () => removeAddress(id),
            },
        ]);
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.titleRow}>
                <Ionicons name="location-outline" size={22} color={currentTheme.primary} />
                <Text style={styles.title} accessibilityRole="header">Mes Adresses</Text>
            </View>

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
                        <Ionicons name="chevron-forward" size={18} color={currentTheme.textSecondary} />
                    </View>

                    <Text style={styles.addressText}>{addr.address}</Text>
                    <View
                        style={styles.phoneRow}
                        accessible
                        accessibilityLabel={`Téléphone : ${addr.phone}`}
                    >
                        <Ionicons name="call-outline" size={14} color={currentTheme.textSecondary} />
                        <Text style={styles.phoneText}>{addr.phone}</Text>
                    </View>

                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={styles.editButton}
                            onPress={() => Alert.alert('Bientôt disponible', "La modification d'adresse arrive dans une prochaine version.")}
                            accessibilityRole="button"
                            accessibilityLabel={`Modifier l'adresse ${addr.label}`}
                        >
                            <Ionicons name="pencil-outline" size={16} color={currentTheme.primary} />
                            <Text style={styles.editButtonText}>Modifier</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => handleDelete(addr.id)}
                            accessibilityRole="button"
                            accessibilityLabel={`Supprimer l'adresse ${addr.label}`}
                        >
                            <Ionicons name="trash-outline" size={16} color={currentTheme.error} />
                            <Text style={styles.deleteButtonText}>Supprimer</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}

            <TouchableOpacity
                style={styles.addButton}
                onPress={handleAdd}
                accessibilityRole="button"
                accessibilityLabel="Ajouter une adresse"
            >
                <Ionicons name="add-outline" size={20} color={currentTheme.primary} />
                <Text style={styles.addButtonText}>Ajouter une adresse</Text>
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
    addressCard: {
        backgroundColor: theme.surface,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        marginBottom: SPACING.md,
        ...SHADOWS.small,
    },
    addressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.md,
    },
    label: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        color: theme.text,
        marginBottom: SPACING.sm,
    },
    defaultBadge: {
        backgroundColor: `${theme.primary}20`,
        paddingVertical: SPACING.xs,
        paddingHorizontal: SPACING.sm,
        borderRadius: RADIUS.md,
    },
    defaultBadgeText: {
        fontSize: SIZES.xs,
        color: theme.primary,
        fontWeight: '600',
    },
    chevron: {
        fontSize: SIZES.lg,
        color: theme.textSecondary,
    },
    addressText: {
        fontSize: SIZES.md,
        color: theme.text,
        marginBottom: SPACING.sm,
        lineHeight: 20,
    },
    phoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.md,
    },
    phoneText: {
        fontSize: SIZES.sm,
        color: theme.textSecondary,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: SPACING.sm,
        marginTop: SPACING.md,
        paddingTop: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: theme.border,
    },
    editButton: {
        flex: 1,
        flexDirection: 'row',
        gap: SPACING.sm,
        backgroundColor: `${theme.primary}15`,
        borderRadius: RADIUS.lg,
        paddingVertical: SPACING.md,
        minHeight: TOUCH_TARGET,
        alignItems: 'center',
        justifyContent: 'center',
    },
    editButtonText: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: theme.primary,
    },
    deleteButton: {
        flex: 1,
        flexDirection: 'row',
        gap: SPACING.sm,
        backgroundColor: `${theme.error}15`,
        borderRadius: RADIUS.lg,
        paddingVertical: SPACING.md,
        minHeight: TOUCH_TARGET,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteButtonText: {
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
        marginTop: SPACING.md,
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
