import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useToastNotification } from '../context/ToastContext';
import { useUser } from '../context/UserContext';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';

export default function EditProfileScreen({ navigation }) {
    const { user, updateUser } = useUser();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        ville: '',
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const { showSuccess, showError } = useToastNotification();

    // Initialize form data with user data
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

        // Validation du nom (non vide, min 3 caractères)
        if (!formData.name.trim()) {
            newErrors.name = 'Le nom est obligatoire';
        } else if (formData.name.trim().length < 3) {
            newErrors.name = 'Le nom doit contenir au moins 3 caractères';
        }

        // Validation du email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = 'L\'email est obligatoire';
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = 'Email invalide';
        }

        // Validation du téléphone (non vide, au moins 8 chiffres)
        const phoneRegex = /^[\d\s\+\-]{8,}$/;
        if (!formData.phone.trim()) {
            newErrors.phone = 'Le téléphone est obligatoire';
        } else if (!phoneRegex.test(formData.phone)) {
            newErrors.phone = 'Téléphone invalide (min 8 chiffres)';
        }

        // Validation de la ville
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
                // Update user data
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
                <Text style={styles.label}>Nom</Text>
                <TextInput
                    style={[styles.input, errors.name && styles.inputError]}
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder="Votre nom"
                />
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

                <Text style={styles.label}>Email</Text>
                <TextInput
                    style={[styles.input, errors.email && styles.inputError]}
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    placeholder="Votre email"
                    keyboardType="email-address"
                />
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

                <Text style={styles.label}>Téléphone</Text>
                <TextInput
                    style={[styles.input, errors.phone && styles.inputError]}
                    value={formData.phone}
                    onChangeText={(text) => setFormData({ ...formData, phone: text })}
                    placeholder="Votre téléphone"
                    keyboardType="phone-pad"
                />
                {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

                <Text style={styles.label}>Ville</Text>
                <TextInput
                    style={[styles.input, errors.ville && styles.inputError]}
                    value={formData.ville}
                    onChangeText={(text) => setFormData({ ...formData, ville: text })}
                    placeholder="Votre ville"
                />
                {errors.ville && <Text style={styles.errorText}>{errors.ville}</Text>}

                <TouchableOpacity
                    style={[styles.saveButton, loading && { opacity: 0.6 }]}
                    onPress={handleSave}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text style={styles.saveButtonText}>💾 Enregistrer</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 16,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.xl,
        padding: 20,
        marginTop: 16,
        ...SHADOWS.small,
    },
    label: {
        fontSize: SIZES.md,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
        marginTop: 16,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: SIZES.md,
        color: COLORS.text,
    },
    inputError: {
        borderColor: '#E74C3C',
        backgroundColor: '#FADBD8',
    },
    errorText: {
        color: '#E74C3C',
        fontSize: SIZES.sm,
        marginTop: 4,
        fontWeight: '500',
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.lg,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 24,
    },
    saveButtonText: {
        fontSize: SIZES.md,
        fontWeight: '600',
        color: '#fff',
    },
});
