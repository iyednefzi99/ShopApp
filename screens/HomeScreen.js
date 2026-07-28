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
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useToastNotification } from '../context/ToastContext';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import HeroSection from '../components/HeroSection';
import { SIZES, SHADOWS, RADIUS, FONTS, TOUCH_TARGET, hitSlopFor, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [failedImages, setFailedImages] = useState({});

  const { products, categories, loading, source, refresh } = useProducts();
  const { addToCart } = useCart();
  const { addToFavorites, removeFromFavorites, isFavorite } = useUser();
  const { currentTheme } = useTheme();
  const styles = getStyles(currentTheme);
  const { showSuccess } = useToastNotification();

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

  const handleImageError = (productId) => {
    setFailedImages(prev => ({ ...prev, [productId]: true }));
  };

  const filteredProducts = products.filter(product => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query
      || product.nom.toLowerCase().includes(query)
      || product.categorie.toLowerCase().includes(query)
      || product.description.toLowerCase().includes(query);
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
      accessibilityRole="button"
      accessibilityLabel={`Catégorie ${item}`}
      accessibilityState={{ selected: selectedCategory === item }}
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
      // On web this View becomes a real <button>, and the favorite / add-to-cart
      // buttons nested inside it make invalid HTML (React logs a hydration
      // error). Drop the role on web only: the card stays focusable and
      // labelled, and its children keep their own button semantics.
      accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
      accessibilityLabel={`${item.nom}, ${item.prix} euros, ${item.categorie}`}
      accessibilityHint="Ouvre la fiche du produit"
      // The card is a single accessibility element, so the nested favorite and
      // add-to-cart buttons are not individually focusable on iOS. Expose them
      // as custom actions instead.
      accessibilityActions={[
        { name: 'addToCart', label: 'Ajouter au panier' },
        {
          name: 'toggleFavorite',
          label: isFavorite(item.id) ? 'Retirer des favoris' : 'Ajouter aux favoris',
        },
      ]}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => {
        if (actionName === 'addToCart') handleAddToCart(item);
        if (actionName === 'toggleFavorite') handleToggleFavorite(item);
      }}
    >
      <View style={styles.productImageContainer}>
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
          colors={['transparent', 'rgba(0,0,0,0.3)']}
          style={styles.productImageOverlay}
        />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{item.categorie}</Text>
        </View>
        <TouchableOpacity
          style={styles.favoriteBtn}
          onPress={() => handleToggleFavorite(item)}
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
        <Text style={styles.productName} numberOfLines={2}>
          {item.nom}
        </Text>
        <Text style={styles.productPrice}>{item.prix} €</Text>

        <TouchableOpacity
          style={styles.addToCartBtn}
          onPress={() => handleAddToCart(item)}
          accessibilityRole="button"
          accessibilityLabel={`Ajouter ${item.nom} au panier`}
        >
          <LinearGradient
            colors={currentTheme.gradientPrimary}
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
        <View style={styles.searchInputWrapper}>
          {/* Decorative: filtering happens live in onChangeText, so this is an
              adornment, not a control. It sits inside the field because as a
              separate raised tile it read as a tappable search button that
              did nothing. */}
          <Ionicons
            name="search"
            size={20}
            color={currentTheme.textMuted}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un produit..."
            placeholderTextColor={currentTheme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            accessibilityLabel="Rechercher un produit"
            accessibilityHint="La liste se filtre au fur et à mesure de la saisie"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => setSearchQuery('')}
              hitSlop={hitSlopFor(24)}
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche"
            >
              <Ionicons name="close-circle" size={20} color={currentTheme.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.flatListContent}
        columnWrapperStyle={styles.productRow}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor={currentTheme.primary}
            colors={[currentTheme.primary]}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.listStateContainer}>
              <ActivityIndicator size="large" color={currentTheme.primary} />
              <Text style={styles.listStateText}>Chargement du catalogue...</Text>
            </View>
          ) : (
            <View style={styles.listStateContainer}>
              <Ionicons name="search-outline" size={56} color={currentTheme.textMuted} />
              <Text style={styles.listStateText}>Aucun produit trouvé</Text>
              <Text style={styles.listStateSubtext}>
                Essayez une autre recherche ou catégorie
              </Text>
            </View>
          )
        }
        ListHeaderComponent={
          <>
            <HeroSection
              onExplore={() => navigation.navigate('Categories')}
              onFavorites={() => navigation.navigate('Profil', { screen: 'Favorites' })}
            />

            <View style={styles.categoriesSection}>
              <Text style={styles.sectionTitle} accessibilityRole="header">Catégories</Text>
              {/* The chip row scrolls well past the fold, and with the
                  indicator hidden the last visible chip just looked truncated.
                  This fade over the trailing edge signals "there is more". */}
              <View>
                <FlatList
                  data={['Tous', ...categories]}
                  keyExtractor={(item) => item}
                  renderItem={renderCategory}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoriesList}
                />
                <LinearGradient
                  colors={['transparent', currentTheme.background]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  pointerEvents="none"
                  style={styles.categoriesFade}
                />
              </View>
            </View>

            {/* 'cache' = dernier catalogue distant connu, 'local' = catalogue
                embarqué. Les deux sont hors ligne, mais le second est figé et
                bien plus ancien, d'où deux messages distincts. */}
            {(source === 'local' || source === 'cache') && !loading && (
              <View style={styles.offlineNotice} accessibilityRole="alert">
                <Ionicons
                  name="cloud-offline-outline"
                  size={16}
                  color={currentTheme.textSecondary}
                />
                <Text style={styles.offlineNoticeText}>
                  {source === 'cache'
                    ? 'Catalogue en cache — tirez pour actualiser'
                    : 'Catalogue hors ligne — tirez pour réessayer'}
                </Text>
              </View>
            )}

            <View style={styles.productsSection}>
              <View style={styles.productsHeader}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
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

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.surface,
    ...SHADOWS.small,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginRight: SPACING.md,
  },
  appName: {
    fontSize: SIZES.xxl,
    fontWeight: '700',
    color: theme.primary,
    letterSpacing: 0.5,
  },
  header: {
    paddingTop: SPACING.huge,
    paddingBottom: SPACING.xl,
  },
  headerContent: {
    paddingHorizontal: SPACING.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  headerSubtitle: {
    fontSize: SIZES.sm,
    color: theme.textPrimary,
    opacity: 0.9,
  },
  cartBtn: {
    position: 'relative',
    padding: SPACING.sm,
  },
  cartIcon: {
    fontSize: SIZES.xl,
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: theme.accent,
    borderRadius: RADIUS.round,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: theme.textPrimary,
    fontSize: SIZES.xs,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    ...SHADOWS.light,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
    fontSize: SIZES.md,
    color: theme.text,
  },
  clearBtn: {
    paddingRight: SPACING.lg,
  },
  searchIcon: {
    marginLeft: SPACING.lg,
  },
  categoriesSection: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.sm,
  },
  pageHeader: {
    paddingTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  categoriesList: {
    paddingRight: SPACING.xl,
    paddingVertical: SPACING.xs,
  },
  categoriesFade: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 32,
  },
  categoryChip: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    marginRight: SPACING.md,
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
    ...SHADOWS.light,
  },
  categoryChipActive: {
    backgroundColor: theme.primary,
  },
  categoryChipText: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: theme.textPrimary,
  },
  banner: {
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.xl,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    ...SHADOWS.medium,
  },
  bannerContent: {
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: SPACING.sm,
  },
  bannerSubtitle: {
    fontSize: SIZES.md,
    color: theme.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    opacity: 0.9,
  },
  bannerBtn: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  bannerBtnText: {
    color: theme.secondary,
    fontSize: SIZES.md,
    fontWeight: 'bold',
  },
  productsSection: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.sm,
  },
  productsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  productsCount: {
    fontSize: SIZES.sm,
    color: theme.textSecondary,
  },
  flatListContent: {
    paddingBottom: SPACING.xl,
  },
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    backgroundColor: theme.surfaceVariant,
    borderRadius: RADIUS.md,
  },
  offlineNoticeText: {
    fontSize: SIZES.xs,
    color: theme.textSecondary,
    marginLeft: SPACING.sm,
  },
  listStateContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.huge,
    paddingHorizontal: SPACING.xl,
  },
  listStateText: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    color: theme.text,
    marginTop: SPACING.lg,
    textAlign: 'center',
  },
  listStateSubtext: {
    fontSize: SIZES.md,
    color: theme.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  productsGrid: {
    paddingBottom: SPACING.md,
  },
  productRow: {
    // The card width assumes 20px screen gutters; without this padding the
    // space-between row pushes cards flush against the screen edges.
    paddingHorizontal: SPACING.xl,
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  productCard: {
    backgroundColor: theme.surface,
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
    backgroundColor: theme.surfaceVariant,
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
    backgroundColor: theme.primaryDark + 'E6',
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  categoryBadgeText: {
    color: theme.textPrimary,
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
    padding: SPACING.lg,
  },
  productName: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
    marginBottom: SPACING.sm,
  },
  productPrice: {
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    color: theme.primary,
    marginBottom: SPACING.md,
  },
  addToCartBtn: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  addToCartGradient: {
    paddingVertical: SPACING.sm,
    minHeight: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartText: {
    color: theme.textPrimary,
    fontSize: SIZES.sm,
    fontWeight: 'bold',
  },
});
