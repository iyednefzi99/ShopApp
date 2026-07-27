import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';

export default function OrdersScreen() {
    const { orders } = useUser();
    const { currentTheme } = useTheme();
    const styles = getStyles(currentTheme);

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
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title} accessibilityRole="header">
                Mes Commandes ({orders.length})
            </Text>

            {orders.map((order) => (
                <TouchableOpacity
                    key={order.id}
                    style={styles.orderCard}
                    accessibilityRole="button"
                    accessibilityLabel={`Commande ${order.number}, ${order.status}, du ${order.date}, total ${order.total.toFixed(2)} euros`}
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
                    <View style={styles.orderFooter}>
                        <Text style={styles.total}>{order.total.toFixed(2)} €</Text>
                        <Ionicons name="chevron-forward" size={18} color={currentTheme.textSecondary} />
                    </View>
                </TouchableOpacity>
            ))}

            <View style={styles.spacer} />
        </ScrollView>
    );
}

const getStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    emptyContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: theme.text,
        marginTop: 16,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: SIZES.md,
        color: theme.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    title: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: theme.text,
        marginBottom: 16,
    },
    orderCard: {
        backgroundColor: theme.surface,
        borderRadius: RADIUS.lg,
        padding: 16,
        marginBottom: 12,
        ...SHADOWS.small,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    orderNumber: {
        fontSize: SIZES.md,
        fontWeight: '700',
        color: theme.text,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: RADIUS.xl,
    },
    status: {
        fontSize: SIZES.xs,
        fontWeight: '600',
    },
    orderDateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    orderDate: {
        fontSize: SIZES.sm,
        color: theme.textSecondary,
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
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
