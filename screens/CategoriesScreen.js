import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { categories } from '../data/products';
import { COLORS, SIZES, SHADOWS, RADIUS } from '../constants/theme';

const { width } = Dimensions.get('window');

const ICONS = {
  'Électronique': '📱',
  'Vêtements': '👕',
  'Accessoires': '⌚',
  'Maison': '🏠',
  'Sport': '⚽',
  'Livres': '📚',
  'Beauté': '💄',
  'Alimentation': '🍎',
  'Jardinage': '🌱',
  'Animaux': '🐾',
  'Bricolage': '🔧',
  'Auto-Moto': '🚗',
  'Enfants': '🧸',
  'Voyage': '✈️'
};

const FILTERS = ['Tous', 'Électronique', 'Mode', 'Maison', 'Sport & Loisirs', 'Nouveau'];

export default function CategoriesScreen({ navigation }) {
  const [selectedFilter, setSelectedFilter] = useState('Tous');

  const filteredCategories = selectedFilter === 'Tous'
    ? categories
    : selectedFilter === 'Nouveau'
      ? ['Jardinage', 'Animaux', 'Bricolage', 'Auto-Moto', 'Enfants', 'Voyage']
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
          >
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{ICONS[item] || '🏷️'}</Text>
            </View>
            <Text style={styles.name} numberOfLines={2}>{item}</Text>
            <View style={styles.arrow}>
              <Text style={styles.arrowText}>→</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>Aucune catégorie trouvée</Text>
            <Text style={styles.emptySubtext}>Essayez un autre filtre</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  // Filters
  filtersContainer: {
    marginBottom: 20,
  },
  filtersList: {
    paddingHorizontal: 20,
  },
  filterChip: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.surface,
    fontWeight: '600',
  },

  // Grid
  gridContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 24,
    ...SHADOWS.medium,
    flex: 1,
    marginHorizontal: 4,
    maxWidth: (width - 40 - 16) / 2,
    minHeight: 160,
    position: 'relative',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: SIZES.xxxl,
  },
  name: {
    fontSize: SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  arrow: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: COLORS.primary,
    width: 24,
    height: 24,
    borderRadius: RADIUS.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    color: COLORS.surface,
    fontSize: SIZES.sm,
    fontWeight: 'bold',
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
});
