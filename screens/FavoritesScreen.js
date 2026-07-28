import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    FlatList,
    TouchableOpacity,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES, SHADOWS, RADIUS, TOUCH_TARGET, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';

export default function FavoritesScreen({ navigation }) {
    const { favorites, removeFromFavorites, isFavorite } = useUser();
    const { addToCart } = useCart();
    const { showSuccess, showWarning } = useToastNotification();
    const { currentTheme } = useTheme();
    const styles = getStyles(currentTheme);

    const handleAddToCart = (product) => {
        addToCart(product);
        showSuccess(`${product.nom} ajouté au panier`);
    };

    const handleRemoveFavorite = async (product) => {
        await removeFromFavorites(product.id);
        showSuccess(`${product.nom} retiré des favoris`);
    };

    const handleViewDetails = (product) => {
        // Favorites lives in the Profil stack, which has no product-details
        // screen: jump to the Accueil tab and open the details there.
        const tabNavigation = navigation.getParent?.();
        if (tabNavigation) {
            tabNavigation.navigate('Accueil', {
                screen: 'HomeProductDetails',
                params: { product },
            });
        }
    };

    const renderFavoriteItem = ({ item }) => (
        <View style={styles.productCard}>
            <View style={styles.imageContainer}>
                <Image
                    source={typeof item.image === 'string' ? { uri: item.image } : item.image}
                    style={styles.image}
                />
                <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={() => handleRemoveFavorite(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Retirer ${item.nom} des favoris`}
                >
                    <Ionicons name="heart" size={20} color={currentTheme.secondary} />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <Text style={styles.productName} numberOfLines={2}>
                    {item.nom}
                </Text>
                <Text style={styles.category}>{item.categorie}</Text>
                <Text style={styles.description} numberOfLines={2}>
                    {item.description}
                </Text>

                <View style={styles.footer}>
                    <Text style={styles.price}>{item.prix.toFixed(2)} €</Text>
                    <TouchableOpacity
                        style={styles.detailsButton}
                        onPress={() => handleViewDetails(item)}
                        accessibilityRole="button"
                        accessibilityLabel={`Voir les détails de ${item.nom}`}
                    >
                        <Text style={styles.detailsButtonText}>Voir détails</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.addToCartButton}
                    onPress={() => handleAddToCart(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Ajouter ${item.nom} au panier`}
                >
                    <Ionicons name="cart-outline" size={18} color="#fff" />
                    <Text style={styles.addToCartText}>Ajouter au panier</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {favorites.length === 0 ? (
                <ScrollView style={styles.emptyContainer} contentContainerStyle={{ flex: 1 }}>
                    <View style={styles.emptyContent}>
                        <Ionicons
                            name="heart-dislike-outline"
                            size={56}
                            color={currentTheme.textMuted}
                            style={styles.emptyIcon}
                        />
                        <Text style={styles.emptyTitle} accessibilityRole="header">Pas de favoris</Text>
                        <Text style={styles.emptyDescription}>
                            Ajoutez des produits à vos favoris pour les retrouver ici
                        </Text>
                        <TouchableOpacity
                            style={styles.emptyCta}
                            onPress={() => navigation.getParent?.()?.navigate('Accueil')}
                            accessibilityRole="button"
                            accessibilityLabel="Découvrir les produits"
                        >
                            <Ionicons name="storefront-outline" size={18} color="#fff" />
                            <Text style={styles.emptyCtaText}>Découvrir les produits</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            ) : (
                <FlatList
                    data={favorites}
                    renderItem={renderFavoriteItem}
                    keyExtractor={(item) => item.id.toString()}
                    scrollEnabled={true}
                    contentContainerStyle={styles.listContent}
                    ListHeaderComponent={
                        <View style={styles.header}>
                            <Text style={styles.title} accessibilityRole="header">Mes Favoris</Text>
                            <Text style={styles.count}>
                                {favorites.length} produit{favorites.length > 1 ? 's' : ''}
                            </Text>
                        </View>
                    }
                    ListFooterComponent={<View style={styles.spacer} />}
                />
            )}
        </View>
    );
}

const getStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    emptyContainer: {
        flex: 1,
        backgroundColor: theme.background,
    },
    emptyContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
    },
    emptyIcon: {
        marginBottom: SPACING.lg,
    },
    emptyTitle: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: theme.text,
        marginBottom: SPACING.sm,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: SIZES.md,
        color: theme.textSecondary,
        textAlign: 'center',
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
    header: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
        paddingBottom: SPACING.md,
    },
    title: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: theme.text,
        marginBottom: SPACING.xs,
    },
    count: {
        fontSize: SIZES.sm,
        color: theme.textSecondary,
    },
    listContent: {
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.lg,
    },
    productCard: {
        backgroundColor: theme.surface,
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.lg,
        overflow: 'hidden',
        ...SHADOWS.small,
    },
    imageContainer: {
        position: 'relative',
        width: '100%',
        height: 200,
        backgroundColor: theme.background,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    favoriteButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.small,
    },
    content: {
        padding: SPACING.lg,
    },
    productName: {
        fontSize: SIZES.md,
        fontWeight: '700',
        color: theme.text,
        marginBottom: SPACING.xs,
    },
    category: {
        fontSize: SIZES.xs,
        color: theme.primary,
        fontWeight: '600',
        marginBottom: SPACING.sm,
    },
    description: {
        fontSize: SIZES.sm,
        color: theme.textSecondary,
        marginBottom: SPACING.md,
        lineHeight: 18,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
        paddingBottom: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
    },
    price: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        color: theme.primary,
    },
    detailsButton: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        minHeight: TOUCH_TARGET,
        justifyContent: 'center',
        borderRadius: RADIUS.md,
        borderWidth: 1,
        borderColor: theme.primary,
    },
    detailsButtonText: {
        color: theme.primary,
        fontSize: SIZES.xs,
        fontWeight: '600',
    },
    addToCartButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.primary,
        borderRadius: RADIUS.md,
        paddingVertical: SPACING.md,
        minHeight: TOUCH_TARGET,
        gap: SPACING.sm,
    },
    addToCartText: {
        color: 'white',
        fontSize: SIZES.md,
        fontWeight: '700',
    },
    spacer: {
        height: 20,
    },
});
