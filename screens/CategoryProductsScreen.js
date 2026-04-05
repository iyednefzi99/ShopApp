import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { products } from '../data/products';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';
import { useToastNotification } from '../context/ToastContext';
import { useUser } from '../context/UserContext';

const { width } = Dimensions.get('window');

export default function CategoryProductsScreen({ route, navigation }) {
  const { categorie } = route.params;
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
    >
      <View style={styles.imageContainer}>
        {failedImages[item.id] ? (
          <View style={[styles.productImage, styles.placeholderImage]}>
            <Text style={styles.placeholderText}>📦</Text>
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
        >
          <Text style={styles.favoriteIcon}>
            {isFavorite(item.id) ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.nom}</Text>
        <Text style={styles.productPrice}>{item.prix} €</Text>

        <TouchableOpacity
          style={styles.viewBtn}
          onPress={(e) => {
            e.stopPropagation(); // Prevent event bubbling
            navigation.navigate('CategoryProductDetails', { product: item });
          }}
        >
          <LinearGradient
            colors={COLORS.gradientPrimary}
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
      {/* Header */}
      <LinearGradient
        colors={COLORS.gradientPrimary}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.categoryTitle}>{categorie}</Text>
          <Text style={styles.productCount}>
            {filtered.length} produit{filtered.length > 1 ? 's' : ''}
          </Text>
        </View>
      </LinearGradient>

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Trier par:</Text>
        <View style={styles.sortOptions}>
          {[
            { key: 'name', label: 'Nom' },
            { key: 'price-low', label: 'Prix ↑' },
            { key: 'price-high', label: 'Prix ↓' }
          ].map(option => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sortChip,
                sortBy === option.key && styles.sortChipActive
              ]}
              onPress={() => setSortBy(option.key)}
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
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyText}>Aucun produit trouvé</Text>
            <Text style={styles.emptySubtext}>Cette catégorie est vide pour le moment</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Header
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.round,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  backBtnText: {
    fontSize: SIZES.lg,
    color: COLORS.surface,
    fontWeight: 'bold',
  },
  headerContent: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.surface,
    marginBottom: 4,
  },
  productCount: {
    fontSize: SIZES.sm,
    color: COLORS.surface,
    opacity: 0.9,
  },

  // Sort Options
  sortContainer: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sortLabel: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  sortChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  sortChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  sortChipText: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  sortChipTextActive: {
    color: COLORS.surface,
    fontWeight: '600',
  },

  // Grid
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    ...SHADOWS.medium,
    flex: 1,
    marginHorizontal: 4,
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
    backgroundColor: '#E8E6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  productInfo: {
    padding: 16,
    alignItems: 'center',
  },
  productName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 20,
  },
  productPrice: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 12,
  },
  viewBtn: {
    width: '100%',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  viewBtnGradient: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  viewBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.sm,
    fontWeight: '600',
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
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
