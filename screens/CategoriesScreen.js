import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProducts } from '../context/ProductsContext';
import { useTheme } from '../context/ThemeContext';
import { SIZES, SHADOWS, RADIUS, TOUCH_TARGET, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');

// Ionicons name per category.
const ICONS = {
  'Électronique': 'phone-portrait-outline',
  'Vêtements': 'shirt-outline',
  'Accessoires': 'watch-outline',
  'Maison': 'home-outline',
  'Sport': 'football-outline',
  'Livres': 'book-outline',
  'Beauté': 'rose-outline',
  'Alimentation': 'nutrition-outline',
  'Jardinage': 'leaf-outline',
  'Animaux': 'paw-outline',
  'Bricolage': 'hammer-outline',
  'Auto-Moto': 'car-sport-outline',
  'Enfants': 'happy-outline',
  'Voyage': 'airplane-outline',
};

const FILTERS = ['Tous', 'Électronique', 'Mode', 'Maison', 'Sport & Loisirs', 'Nouveau'];

export default function CategoriesScreen({ navigation }) {
  const [selectedFilter, setSelectedFilter] = useState('Tous');
  const { categories } = useProducts();
  const { currentTheme } = useTheme();
  const styles = getStyles(currentTheme);

  const filteredCategories = selectedFilter === 'Tous'
    ? categories
    : selectedFilter === 'Nouveau'
      ? ['Jardinage', 'Animaux', 'Bricolage', 'Auto-Moto', 'Enfants', 'Voyage']
        .filter(cat => categories.includes(cat))
      : categories.filter(cat => {
        if (selectedFilter === 'Électronique') return cat === 'Électronique';
        if (selectedFilter === 'Mode') return ['Vêtements', 'Accessoires', 'Beauté'].includes(cat);
        if (selectedFilter === 'Maison') return ['Maison', 'Alimentation'].includes(cat);
        if (selectedFilter === 'Sport & Loisirs') return ['Sport', 'Livres'].includes(cat);
        return true;
      });

  return (
    <View style={styles.container}>
      {/* Header */}


      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          data={FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedFilter === item && styles.filterChipActive
              ]}
              onPress={() => setSelectedFilter(item)}
              accessibilityRole="button"
              accessibilityLabel={`Filtre ${item}`}
              accessibilityState={{ selected: selectedFilter === item }}
            >
              <Text style={[
                styles.filterText,
                selectedFilter === item && styles.filterTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      {/* Categories Grid */}
      <FlatList
        data={filteredCategories}
        keyExtractor={item => item}
        numColumns={2}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('CategoryProducts', { categorie: item })}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Catégorie ${item}`}
            accessibilityHint="Affiche les produits de cette catégorie"
          >
            <View style={styles.iconContainer}>
              <Ionicons
                name={ICONS[item] || 'pricetag-outline'}
                size={28}
                color={currentTheme.primary}
              />
            </View>
            <Text style={styles.name} numberOfLines={2}>{item}</Text>
            <View style={styles.arrow}>
              <Ionicons name="arrow-forward" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="search-outline"
              size={56}
              color={currentTheme.textMuted}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyText}>Aucune catégorie trouvée</Text>
            <Text style={styles.emptySubtext}>Essayez un autre filtre</Text>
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

  // Header
  header: {
    paddingTop: SPACING.huge,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  headerTitle: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: theme.text,
  },

  // Filters
  filtersContainer: {
    marginBottom: SPACING.xl,
  },
  filtersList: {
    paddingHorizontal: SPACING.xl,
  },
  filterChip: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.md,
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  filterChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  filterText: {
    fontSize: SIZES.md,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: theme.textPrimary,
    fontWeight: '600',
  },

  // Grid
  gridContainer: {
    padding: SPACING.xl,
    paddingBottom: SPACING.huge * 2,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  card: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xxl,
    ...SHADOWS.medium,
    flex: 1,
    marginHorizontal: SPACING.xs,
    maxWidth: (width - 40 - 16) / 2,
    minHeight: 160,
    position: 'relative',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.round,
    backgroundColor: theme.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  name: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: theme.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  arrow: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: theme.primary,
    width: 24,
    height: 24,
    borderRadius: RADIUS.round,
    justifyContent: 'center',
    alignItems: 'center',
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
});
