import React from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { getToastStyles, getToastIcon } from '../utils/Toast';

const { height } = Dimensions.get('window');

export default function ToastContainer({ toasts, removeToast }) {
    if (!toasts || toasts.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            {toasts.map((toast, index) => (
                <Animated.View
                    key={toast.id}
                    style={[
                        getToastStyles(toast.type),
                        { marginTop: index * 5 },
                    ]}
                >
                    <Text style={styles.icon}>{getToastIcon(toast.type)}</Text>
                    <Text style={styles.message}>{toast.message}</Text>
                </Animated.View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 40,
        left: 12,
        right: 12,
        zIndex: 9999,
    },
    icon: {
        marginRight: 6,
        fontSize: 16,
    },
    message: {
        flex: 1,
        color: '#fff',
        fontSize: 12,
        fontWeight: '500',
    },
});
