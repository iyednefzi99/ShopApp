/**
 * 🏠 HomeScreen - Écran d'accueil principal
 * Affiche la liste des produits avec recherche et filtrage par catégories
 * Permet d'ajouter des produits au panier
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { products, categories } from '../data/products';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { COLORS, SIZES, SHADOWS, RADIUS, FONTS } from '../constants/theme';

// Dimensions de l'écran pour les calculs responsives
const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  // ============================================
  // ÉTATS LOCAUX
  // ============================================
  const [searchQuery, setSearchQuery] = useState('');           // Requête de recherche
  const [selectedCategory, setSelectedCategory] = useState('Tous'); // Catégorie sélectionnée
  const [failedImages, setFailedImages] = useState({});         // Images qui n'ont pas chargé

  // ============================================
  // CONTEXTES
  // ============================================
  const { addToCart } = useCart();                              // Fonction ajouter au panier
  const { addToFavorites, removeFromFavorites, isFavorite } = useUser(); // Gestion favoris
  const { currentTheme } = useTheme();                          // Thème actuel
  const { showSuccess } = useToastNotification();               // Notification de succès

  // ============================================
  // GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================

  // Ajouter un produit au panier avec notification
  const handleAddToCart = (product) => {
    addToCart(product);
    showSuccess(`${product.nom} ajouté au panier`);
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

  // Gérer les erreurs de chargement d'images
  const handleImageError = (productId) => {
    setFailedImages(prev => ({ ...prev, [productId]: true }));
  };

  // ============================================
  // FILTRES ET DONNÉES
  // ============================================

  // Filtrer les produits selon recherche et catégorie
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.nom.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Tous' || product.categorie === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const renderCategory = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryChip,
        selectedCategory === item && styles.categoryChipActive,
      ]}
      onPress={() => setSelectedCategory(item)}
    >
      <Text
        style={[
          styles.categoryChipText,
          selectedCategory === item && styles.categoryChipTextActive,
        ]}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderProduct = ({ item }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('HomeProductDetails', { product: item })}
    >
      <View style={styles.productImageContainer}>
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
          colors={['transparent', 'rgba(0,0,0,0.3)']}
          style={styles.productImageOverlay}
        />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{item.categorie}</Text>
        </View>
        <TouchableOpacity
          style={styles.favoriteBtn}
          onPress={() => handleToggleFavorite(item)}
        >
          <Text style={styles.favoriteIcon}>
            {isFavorite(item.id) ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.nom}
        </Text>
        <Text style={styles.productPrice}>{item.prix} €</Text>

        <TouchableOpacity style={styles.addToCartBtn} onPress={() => handleAddToCart(item)}>
          <LinearGradient
            colors={COLORS.gradientPrimary}
            style={styles.addToCartGradient}
          >
            <Text style={styles.addToCartText}>Ajouter</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>


      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un produit..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.searchBtn}>
          <Text style={styles.searchIcon}>🔍</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.flatListContent}
        columnWrapperStyle={styles.productRow}
        ListHeaderComponent={
          <>
            {/* Categories */}
            <View style={styles.categoriesSection}>
              <Text style={styles.sectionTitle}>Catégories</Text>
              <FlatList
                data={['Tous', ...categories]}
                keyExtractor={(item) => item}
                renderItem={renderCategory}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoriesList}
              />
            </View>



            {/* Products Header */}
            <View style={styles.productsSection}>
              <View style={styles.productsHeader}>
                <Text style={styles.sectionTitle}>
                  {selectedCategory === 'Tous' ? 'Tous les produits' : selectedCategory}
                </Text>
                <Text style={styles.productsCount}>
                  {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
                </Text>
              </View>
            </View>
          </>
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

  // Logo Styles
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
    ...SHADOWS.small,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginRight: 12,
  },
  appName: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },

  // Header Styles
  header: {
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  headerSubtitle: {
    fontSize: SIZES.sm,
    color: COLORS.surface,
    opacity: 0.9,
  },
  cartBtn: {
    position: 'relative',
    padding: 8,
  },
  cartIcon: {
    fontSize: SIZES.xl,
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.round,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: COLORS.surface,
    fontSize: SIZES.xs,
    fontWeight: 'bold',
  },

  // Search Styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 20,
    paddingVertical: 14,
    fontSize: SIZES.md,
    color: COLORS.text,
    marginRight: 16,
    ...SHADOWS.light,
  },
  searchBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    ...SHADOWS.light,
  },
  searchIcon: {
    fontSize: SIZES.lg,
  },

  // Categories Styles
  categoriesSection: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 5,
  },
  pageHeader: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  categoriesList: {
    paddingRight: 20,
    paddingVertical: 4,
  },
  categoryChip: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 12,
    ...SHADOWS.light,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
  },
  categoryChipText: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: COLORS.surface,
  },

  // Banner Styles
  banner: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: RADIUS.lg,
    padding: 20,
    ...SHADOWS.medium,
  },
  bannerContent: {
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.surface,
    marginBottom: 8,
  },
  bannerSubtitle: {
    fontSize: SIZES.md,
    color: COLORS.surface,
    textAlign: 'center',
    marginBottom: 16,
    opacity: 0.9,
  },
  bannerBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  bannerBtnText: {
    color: COLORS.secondary,
    fontSize: SIZES.md,
    fontWeight: 'bold',
  },

  // Products Styles
  productsSection: {
    paddingHorizontal: 5,
    paddingBottom: 5,
  },
  productsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  productsCount: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
  },
  flatListContent: {
    paddingBottom: 20,
  },
  productsGrid: {
    paddingBottom: 10,
  },
  productRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  productCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    width: (width - 40 - 16) / 2,
    ...SHADOWS.medium,
    overflow: 'hidden',
  },
  productImageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 140,
  },
  placeholderImage: {
    backgroundColor: '#E8E6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  productImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(99, 102, 241, 0.9)',
    borderRadius: RADIUS.xl,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  categoryBadgeText: {
    color: COLORS.surface,
    fontSize: SIZES.xs,
    fontWeight: 'bold',
  },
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
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  productPrice: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 12,
  },
  addToCartBtn: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  addToCartGradient: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  addToCartText: {
    color: COLORS.surface,
    fontSize: SIZES.sm,
    fontWeight: 'bold',
  },
});
