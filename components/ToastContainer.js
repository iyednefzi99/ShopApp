import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getToastStyles, getToastIcon } from '../utils/Toast';
import { SPACING } from '../constants/theme';

export default function ToastContainer({ toasts, removeToast }) {
    if (!toasts || toasts.length === 0) {
        return null;
    }

    return (
        <View style={styles.container} pointerEvents="box-none">
            {toasts.map((toast, index) => (
                <Animated.View
                    key={toast.id}
                    style={[
                        getToastStyles(toast.type),
                        { marginTop: index * 5 },
                    ]}
                    // Toasts appear without focus moving to them, so they have to
                    // announce themselves. The label omits the decorative icon.
                    accessible
                    accessibilityRole="alert"
                    accessibilityLiveRegion="assertive"
                    accessibilityLabel={toast.message}
                >
                    <Ionicons
                        name={getToastIcon(toast.type)}
                        size={20}
                        color="#fff"
                        style={styles.icon}
                    />
                    <Text style={styles.message}>{toast.message}</Text>
                </Animated.View>
            ))}
        </View>
    );
}

// No theme tokens here: toast colours come from getToastStyles(type).
const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 56,
        left: 16,
        right: 16,
        zIndex: 9999,
    },
    icon: {
        marginRight: SPACING.md,
    },
    message: {
        flex: 1,
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
        lineHeight: 19,
    },
});
