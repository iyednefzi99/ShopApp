import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES, SHADOWS, RADIUS, TOUCH_TARGET, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';

export default function OrdersScreen({ navigation }) {
    const { orders } = useUser();
    const { currentTheme } = useTheme();
    const styles = getStyles(currentTheme);
    const [expandedId, setExpandedId] = useState(null);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Livré':
                return currentTheme.success;
            case 'En transit':
                return currentTheme.info;
            case 'En préparation':
                return currentTheme.accentDark;
            default:
                return currentTheme.textSecondary;
        }
    };

    if (orders.length === 0) {
        return (
            <View style={[styles.container, styles.emptyContainer]}>
                <Ionicons name="receipt-outline" size={56} color={currentTheme.textMuted} />
                <Text style={styles.emptyTitle} accessibilityRole="header">Aucune commande</Text>
                <Text style={styles.emptyDescription}>
                    Vos commandes apparaîtront ici après votre premier achat
                </Text>
                <TouchableOpacity
                    style={styles.emptyCta}
                    onPress={() => navigation.getParent?.()?.navigate('Accueil')}
                    accessibilityRole="button"
                    accessibilityLabel="Commencer mes achats"
                >
                    <Ionicons name="storefront-outline" size={18} color="#fff" />
                    <Text style={styles.emptyCtaText}>Commencer mes achats</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title} accessibilityRole="header">
                Mes Commandes ({orders.length})
            </Text>

            {[...orders].reverse().map((order) => {
                const expanded = expandedId === order.id;
                return (
                    <TouchableOpacity
                        key={order.id}
                        style={styles.orderCard}
                        onPress={() => setExpandedId(expanded ? null : order.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Commande ${order.number}, ${order.status}, du ${order.date}, total ${order.total.toFixed(2)} euros`}
                        accessibilityHint={expanded ? 'Masque le détail des articles' : 'Affiche le détail des articles'}
                        accessibilityState={{ expanded }}
                    >
                        <View style={styles.orderHeader}>
                            <Text style={styles.orderNumber}>{order.number}</Text>
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + '18' }]}>
                                <Text style={[styles.status, { color: getStatusColor(order.status) }]}>
                                    {order.status}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.orderDateRow}>
                            <Ionicons name="calendar-outline" size={14} color={currentTheme.textSecondary} />
                            <Text style={styles.orderDate}>{order.date}</Text>
                        </View>
                        {expanded && (
                            <View style={styles.orderItems}>
                                {(order.items || []).map((item) => (
                                    <View key={item.id} style={styles.orderItemRow}>
                                        <Text style={styles.orderItemName} numberOfLines={1}>
                                            {item.nom}
                                        </Text>
                                        <Text style={styles.orderItemQty}>x{item.quantity}</Text>
                                        <Text style={styles.orderItemPrice}>
                                            {(item.prix * item.quantity).toFixed(2)} €
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        )}
                        <View style={styles.orderFooter}>
                            <Text style={styles.total}>{order.total.toFixed(2)} €</Text>
                            <Ionicons
                                name={expanded ? 'chevron-up' : 'chevron-down'}
                                size={18}
                                color={currentTheme.textSecondary}
                            />
                        </View>
                    </TouchableOpacity>
                );
            })}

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
    emptyContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: SPACING.xxxxl,
    },
    emptyTitle: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: theme.text,
        marginTop: SPACING.lg,
        marginBottom: SPACING.sm,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: SIZES.md,
        color: theme.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    emptyCta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: theme.primary,
        borderRadius: RADIUS.lg,
        paddingHorizontal: SPACING.xxl,
        minHeight: TOUCH_TARGET,
        justifyContent: 'center',
        marginTop: SPACING.xxl,
    },
    emptyCtaText: {
        color: '#fff',
        fontSize: SIZES.md,
        fontWeight: '600',
    },
    orderItems: {
        borderTopWidth: 1,
        borderTopColor: theme.border,
        paddingTop: SPACING.md,
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },
    orderItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    orderItemName: {
        flex: 1,
        fontSize: SIZES.sm,
        color: theme.text,
    },
    orderItemQty: {
        fontSize: SIZES.sm,
        color: theme.textSecondary,
    },
    orderItemPrice: {
        fontSize: SIZES.sm,
        fontWeight: '600',
        color: theme.primary,
        minWidth: 70,
        textAlign: 'right',
    },
    title: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: theme.text,
        marginBottom: SPACING.lg,
    },
    orderCard: {
        backgroundColor: theme.surface,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        marginBottom: SPACING.md,
        ...SHADOWS.small,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    orderNumber: {
        fontSize: SIZES.md,
        fontWeight: '700',
        color: theme.text,
    },
    statusBadge: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.xs,
        borderRadius: RADIUS.xl,
    },
    status: {
        fontSize: SIZES.xs,
        fontWeight: '600',
    },
    orderDateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.md,
    },
    orderDate: {
        fontSize: SIZES.sm,
        color: theme.textSecondary,
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: theme.border,
    },
    total: {
        fontSize: SIZES.md,
        fontWeight: '700',
        color: theme.primary,
    },
    spacer: {
        height: 20,
    },
});
