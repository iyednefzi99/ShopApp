import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToastNotification } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { SIZES, SHADOWS, RADIUS, SPACING } from '../constants/theme';

export default function EditProfileScreen({ navigation }) {
    const { user, updateUser } = useUser();
    const { currentTheme } = useTheme();
    const styles = getStyles(currentTheme);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        ville: '',
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const { showSuccess, showError } = useToastNotification();

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                ville: user.ville || '',
            });
        }
    }, [user]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Le nom est obligatoire';
        } else if (formData.name.trim().length < 3) {
            newErrors.name = 'Le nom doit contenir au moins 3 caractères';
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = 'L\'email est obligatoire';
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = 'Email invalide';
        }

        const phoneRegex = /^[\d\s\+\-]{8,}$/;
        if (!formData.phone.trim()) {
            newErrors.phone = 'Le téléphone est obligatoire';
        } else if (!phoneRegex.test(formData.phone)) {
            newErrors.phone = 'Téléphone invalide (min 8 chiffres)';
        }

        if (!formData.ville.trim()) {
            newErrors.ville = 'La ville est obligatoire';
        } else if (formData.ville.trim().length < 2) {
            newErrors.ville = 'La ville doit contenir au moins 2 caractères';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (validateForm()) {
            setLoading(true);
            try {
                await updateUser(formData);
                showSuccess('Profil mis à jour avec succès');
                navigation.goBack();
            } catch (error) {
                showError('Erreur lors de la mise à jour du profil');
            } finally {
                setLoading(false);
            }
        } else {
            showError('Veuillez corriger les erreurs du formulaire');
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.label} nativeID="labelNom">Nom</Text>
                <TextInput
                    style={[styles.input, errors.name && styles.inputError]}
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder="Votre nom"
                    placeholderTextColor={currentTheme.textMuted}
                    accessibilityLabel="Nom"
                    accessibilityLabelledBy="labelNom"
                    accessibilityHint={errors.name || undefined}
                />
                {errors.name && (
                    <Text
                        style={styles.errorText}
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                    >
                        {errors.name}
                    </Text>
                )}

                <Text style={styles.label} nativeID="labelEmail">Email</Text>
                <TextInput
                    style={[styles.input, errors.email && styles.inputError]}
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    placeholder="Votre email"
                    placeholderTextColor={currentTheme.textMuted}
                    keyboardType="email-address"
                    accessibilityLabel="Email"
                    accessibilityLabelledBy="labelEmail"
                    accessibilityHint={errors.email || undefined}
                />
                {errors.email && (
                    <Text
                        style={styles.errorText}
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                    >
                        {errors.email}
                    </Text>
                )}

                <Text style={styles.label} nativeID="labelTelephone">Téléphone</Text>
                <TextInput
                    style={[styles.input, errors.phone && styles.inputError]}
                    value={formData.phone}
                    onChangeText={(text) => setFormData({ ...formData, phone: text })}
                    placeholder="Votre téléphone"
                    placeholderTextColor={currentTheme.textMuted}
                    keyboardType="phone-pad"
                    accessibilityLabel="Téléphone"
                    accessibilityLabelledBy="labelTelephone"
                    accessibilityHint={errors.phone || undefined}
                />
                {errors.phone && (
                    <Text
                        style={styles.errorText}
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                    >
                        {errors.phone}
                    </Text>
                )}

                <Text style={styles.label} nativeID="labelVille">Ville</Text>
                <TextInput
                    style={[styles.input, errors.ville && styles.inputError]}
                    value={formData.ville}
                    onChangeText={(text) => setFormData({ ...formData, ville: text })}
                    placeholder="Votre ville"
                    placeholderTextColor={currentTheme.textMuted}
                    accessibilityLabel="Ville"
                    accessibilityLabelledBy="labelVille"
                    accessibilityHint={errors.ville || undefined}
                />
                {errors.ville && (
                    <Text
                        style={styles.errorText}
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                    >
                        {errors.ville}
                    </Text>
                )}

                <TouchableOpacity
                    style={[styles.saveButton, loading && { opacity: 0.6 }]}
                    onPress={handleSave}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityLabel="Enregistrer"
                    accessibilityState={{ disabled: loading, busy: loading }}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <View style={styles.saveButtonContent}>
                            <Ionicons name="checkmark-outline" size={18} color="#fff" />
                            <Text style={styles.saveButtonText}>Enregistrer</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const getStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
        padding: SPACING.lg,
    },
    card: {
        backgroundColor: theme.surface,
        borderRadius: RADIUS.xl,
        padding: SPACING.xl,
        marginTop: SPACING.lg,
        ...SHADOWS.small,
    },
    label: {
        fontSize: SIZES.md,
        fontWeight: '600',
        color: theme.text,
        marginBottom: SPACING.sm,
        marginTop: SPACING.lg,
    },
    input: {
        borderWidth: 1,
        borderColor: theme.border,
        borderRadius: RADIUS.lg,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.md,
        fontSize: SIZES.md,
        color: theme.text,
    },
    inputError: {
        borderColor: theme.error,
        backgroundColor: (theme.error) + '10',
    },
    errorText: {
        color: theme.error,
        fontSize: SIZES.sm,
        marginTop: SPACING.xs,
        fontWeight: '500',
    },
    saveButton: {
        backgroundColor: theme.primary,
        borderRadius: RADIUS.lg,
        paddingVertical: SPACING.lg,
        alignItems: 'center',
        marginTop: SPACING.xxl,
    },
    saveButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
    },
    saveButtonText: {
        fontSize: SIZES.md,
        fontWeight: '600',
        color: '#fff',
    },
});
