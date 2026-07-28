import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useProducts } from '../context/ProductsContext';
import { SIZES, SHADOWS, RADIUS, TOUCH_TARGET, hitSlopFor, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useToastNotification } from '../context/ToastContext';
import { useUser } from '../context/UserContext';

const { width } = Dimensions.get('window');

export default function CategoryProductsScreen({ route, navigation }) {
  const { categorie } = route.params;
  const { products } = useProducts();
  const { currentTheme } = useTheme();
  const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);
  const [sortBy, setSortBy] = useState('name'); // 'name', 'price-low', 'price-high'
  const [failedImages, setFailedImages] = useState({});

  const { showSuccess } = useToastNotification();
  const { addToFavorites, removeFromFavorites, isFavorite } = useUser();

  const handleImageError = (productId) => {
    setFailedImages(prev => ({ ...prev, [productId]: true }));
  };

  const handleToggleFavorite = async (product) => {
    if (isFavorite(product.id)) {
      await removeFromFavorites(product.id);
      showSuccess(`${product.nom} retiré des favoris`);
    } else {
      await addToFavorites(product);
      showSuccess(`${product.nom} ajouté aux favoris`);
    }
  };

  const filtered = products.filter(p => p.categorie === categorie);

  const sortedProducts = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.prix - b.prix;
      case 'price-high':
        return b.prix - a.prix;
      default:
        return a.nom.localeCompare(b.nom);
    }
  });

  const renderProduct = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('CategoryProductDetails', { product: item })}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${item.nom}, ${item.prix} euros`}
      accessibilityHint="Ouvre la fiche du produit"
      // Card is one accessibility element, so the nested favorite button is not
      // individually focusable on iOS. Expose it as a custom action.
      accessibilityActions={[
        {
          name: 'toggleFavorite',
          label: isFavorite(item.id) ? 'Retirer des favoris' : 'Ajouter aux favoris',
        },
      ]}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => {
        if (actionName === 'toggleFavorite') handleToggleFavorite(item);
      }}
    >
      <View style={styles.imageContainer}>
        {failedImages[item.id] ? (
          <View style={[styles.productImage, styles.placeholderImage]}>
            <Ionicons name="image-outline" size={40} color={currentTheme.textMuted} />
          </View>
        ) : (
          <Image
            source={{ uri: item.image }}
            style={styles.productImage}
            onError={() => handleImageError(item.id)}
          />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.1)']}
          style={styles.imageOverlay}
        />
        <TouchableOpacity
          style={styles.favoriteBtn}
          onPress={(e) => {
            e.stopPropagation();
            handleToggleFavorite(item);
          }}
          hitSlop={hitSlopFor(32)}
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite(item.id)
              ? `Retirer ${item.nom} des favoris`
              : `Ajouter ${item.nom} aux favoris`
          }
          accessibilityState={{ selected: isFavorite(item.id) }}
        >
          <Ionicons
            name={isFavorite(item.id) ? 'heart' : 'heart-outline'}
            size={18}
            color={isFavorite(item.id) ? currentTheme.secondary : currentTheme.text}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.nom}</Text>
        <Text style={styles.productPrice}>{item.prix} €</Text>

        <TouchableOpacity
          style={styles.viewBtn}
          onPress={(e) => {
            e.stopPropagation();
            navigation.navigate('CategoryProductDetails', { product: item });
          }}
          accessibilityRole="button"
          accessibilityLabel={`Voir les détails de ${item.nom}`}
        >
          <LinearGradient
            colors={currentTheme.gradientPrimary}
            style={styles.viewBtnGradient}
          >
            <Text style={styles.viewBtnText}>Voir détails</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <View style={styles.sortHeader}>
          <Text style={styles.sortLabel}>Trier par</Text>
          <Text style={styles.productCount}>
            {filtered.length} produit{filtered.length > 1 ? 's' : ''}
          </Text>
        </View>
        <View style={styles.sortOptions}>
          {[
            { key: 'name', label: 'Nom', a11yLabel: 'Trier par nom' },
            { key: 'price-low', label: 'Prix ↑', a11yLabel: 'Trier par prix croissant' },
            { key: 'price-high', label: 'Prix ↓', a11yLabel: 'Trier par prix décroissant' }
          ].map(option => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sortChip,
                sortBy === option.key && styles.sortChipActive
              ]}
              onPress={() => setSortBy(option.key)}
              accessibilityRole="button"
              accessibilityLabel={option.a11yLabel}
              accessibilityState={{ selected: sortBy === option.key }}
            >
              <Text style={[
                styles.sortChipText,
                sortBy === option.key && styles.sortChipTextActive
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Products Grid */}
      <FlatList
        data={sortedProducts}
        keyExtractor={item => item.id}
        renderItem={renderProduct}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={56} color={currentTheme.textMuted} style={styles.emptyIcon} />
            <Text style={styles.emptyText}>Aucun produit trouvé</Text>
            <Text style={styles.emptySubtext}>Cette catégorie est vide pour le moment</Text>
          </View>
        }
      />
    </View>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  productCount: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
  },

  // Sort Options
  sortContainer: {
    backgroundColor: theme.surface,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  sortHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sortLabel: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  sortChip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
  },
  sortChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  sortChipText: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  sortChipTextActive: {
    color: theme.textPrimary,
    fontWeight: '600',
  },

  // Grid
  listContainer: {
    padding: SPACING.xl,
    paddingBottom: SPACING.huge * 2,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    ...SHADOWS.medium,
    flex: 1,
    marginHorizontal: SPACING.xs,
    maxWidth: (width - 40 - 16) / 2,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 140,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    backgroundColor: theme.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  productInfo: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  productName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    lineHeight: 20,
  },
  productPrice: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: theme.primary,
    marginBottom: SPACING.md,
  },
  viewBtn: {
    width: '100%',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  viewBtnGradient: {
    paddingVertical: SPACING.md,
    minHeight: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewBtnText: {
    color: theme.textPrimary,
    fontSize: SIZES.sm,
    fontWeight: '600',
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: SPACING.huge * 2,
    paddingHorizontal: SPACING.xxxxl,
  },
  emptyIcon: {
    marginBottom: SPACING.lg,
  },
  emptyText: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: theme.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  emptySubtext: {
    fontSize: SIZES.md,
    color: theme.textSecondary,
    textAlign: 'center',
  },

  // Favorite Button
  favoriteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: RADIUS.round,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {
    fontSize: SIZES.md,
  },
});
