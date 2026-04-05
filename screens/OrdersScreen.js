import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useUser } from '../context/UserContext';

export default function OrdersScreen() {
    const { orders } = useUser();

    const getStatusColor = (status) => {
        switch (status) {
            case 'Livré':
                return '#10B981';
            case 'En transit':
                return '#3B82F6';
            case 'En préparation':
                return '#F59E0B';
            default:
                return COLORS.textSecondary;
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Mes Commandes ({orders.length})</Text>

            {orders.map((order) => (
                <TouchableOpacity key={order.id} style={styles.orderCard}>
                    <View style={styles.orderHeader}>
                        <Text style={styles.orderNumber}>{order.number}</Text>
                        <Text style={[styles.status, { color: getStatusColor(order.status) }]}>
                            {order.status}
                        </Text>
                    </View>
                    <Text style={styles.orderDate}>📅 {order.date}</Text>
                    <View style={styles.orderFooter}>
                        <Text style={styles.total}>{order.total.toFixed(2)} TND</Text>
                        <Text style={styles.chevron}>›</Text>
                    </View>
                </TouchableOpacity>
            ))}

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
    orderCard: {
        backgroundColor: COLORS.surface,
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
        color: COLORS.text,
    },
    status: {
        fontSize: SIZES.sm,
        fontWeight: '600',
    },
    orderDate: {
        fontSize: SIZES.sm,
        color: COLORS.textSecondary,
        marginBottom: 12,
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    total: {
        fontSize: SIZES.md,
        fontWeight: '700',
        color: COLORS.primary,
    },
    chevron: {
        fontSize: SIZES.lg,
        color: COLORS.textSecondary,
    },
    spacer: {
        height: 20,
    },
});
