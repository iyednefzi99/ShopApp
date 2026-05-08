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
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useUser } from '../context/UserContext';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';

export default function FavoritesScreen({ navigation }) {
    const { favorites, removeFromFavorites, isFavorite } = useUser();
    const { addToCart } = useCart();
    const { showSuccess, showWarning } = useToastNotification();

    const handleAddToCart = (product) => {
        addToCart(product);
        showSuccess(`${product.nom} ajouté au panier`);
    };

    const handleRemoveFavorite = async (product) => {
        await removeFromFavorites(product.id);
        showSuccess(`${product.nom} retiré des favoris`);
    };

    const handleViewDetails = (product) => {
        navigation.navigate('HomeProductDetails', { product });
    };

    const renderFavoriteItem = ({ item }) => (
        <View style={styles.productCard}>
            <View style={styles.imageContainer}>
                <Image source={item.image} style={styles.image} />
                <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={() => handleRemoveFavorite(item)}
                >
                    <Text style={styles.favoriteIcon}>❤️</Text>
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
                    <Text style={styles.price}>{item.prix.toFixed(2)} TND</Text>
                    <TouchableOpacity
                        style={styles.detailsButton}
                        onPress={() => handleViewDetails(item)}
                    >
                        <Text style={styles.detailsButtonText}>Voir détails</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.addToCartButton}
                    onPress={() => handleAddToCart(item)}
                >
                    <Text style={styles.addToCartIcon}>🛒</Text>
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
                        <Text style={styles.emptyIcon}>💔</Text>
                        <Text style={styles.emptyTitle}>Pas de favoris</Text>
                        <Text style={styles.emptyDescription}>
                            Ajoutez des produits à vos favoris pour les retrouver ici
                        </Text>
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
                            <Text style={styles.title}>Mes Favoris</Text>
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    emptyContainer: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    emptyContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: SIZES.md,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 12,
    },
    title: {
        fontSize: SIZES.xl,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    count: {
        fontSize: SIZES.sm,
        color: COLORS.textSecondary,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    productCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        marginBottom: 16,
        overflow: 'hidden',
        ...SHADOWS.small,
    },
    imageContainer: {
        position: 'relative',
        width: '100%',
        height: 200,
        backgroundColor: COLORS.background,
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
    favoriteIcon: {
        fontSize: SIZES.xl,
    },
    content: {
        padding: 16,
    },
    productName: {
        fontSize: SIZES.md,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    category: {
        fontSize: SIZES.xs,
        color: COLORS.primary,
        fontWeight: '600',
        marginBottom: 8,
    },
    description: {
        fontSize: SIZES.sm,
        color: COLORS.textSecondary,
        marginBottom: 12,
        lineHeight: 18,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    price: {
        fontSize: SIZES.lg,
        fontWeight: '700',
        color: COLORS.primary,
    },
    detailsButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    detailsButtonText: {
        color: COLORS.primary,
        fontSize: SIZES.xs,
        fontWeight: '600',
    },
    addToCartButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 12,
        gap: 8,
    },
    addToCartIcon: {
        fontSize: SIZES.md,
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
