/**
 * 📱 ShopApp - Application E-Commerce React Native
 * Point d'entrée principal - Gère la navigation et les providers globaux
 * 
 * Architecture:
 * - ThemeProvider (mode dark/light)
 *   ├── CartProvider (gestion panier)
 *   └── ToastProvider (notifications)
 *       └── Navigation (4 onglets + stacks)
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Image, Text } from 'react-native';

// Contextes (gestion d'état)
import { CartProvider, useCart } from './context/CartContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider, useToastNotification } from './context/ToastContext';

// Composant notifications
import ToastContainer from './components/ToastContainer';

// Écrans - Onglet Accueil
import HomeScreen from './screens/HomeScreen';
import ProductDetailsScreen from './screens/ProductDetailsScreen';
import CheckoutScreen from './screens/CheckoutScreen';

// Écrans - Onglet Catégories
import CategoriesScreen from './screens/CategoriesScreen';
import CategoryProductsScreen from './screens/CategoryProductsScreen';

// Écrans - Onglet Panier
import CartScreen from './screens/CartScreen';

// Écrans - Onglet Profil
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import OrdersScreen from './screens/OrdersScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import PaymentScreen from './screens/PaymentScreen';
import AddressesScreen from './screens/AddressesScreen';
import { UserProvider } from './context/UserContext';

// Initialiseurs navigateurs
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Configuration header par défaut (couleur bleue)
const defaultStackOptions = {
  headerStyle: { backgroundColor: '#1A73E8' },
  headerTintColor: '#fff',
  headerTitleAlign: 'center',
};

// Custom Header Component avec Logo
const HeaderWithLogo = ({ title }) => (
  <View style={{
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12
  }}>
    <Image
      source={require('./assets/icon.png')}
      style={{ width: 28, height: 28, resizeMode: 'contain', marginRight: 8 }}
    />
    <Text style={{
      fontSize: 18,
      fontWeight: '700',
      color: '#fff',
      letterSpacing: 0.3
    }}>
      {title || 'ShopApp'}
    </Text>
  </View>
);

// ============================================
// STACKS NAVIGATEURS (4 onglets)
// ============================================

/* 🏠 Stack Accueil - Produits et recherche */
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen
        name='Home'
        component={HomeScreen}
        options={{
          headerTitle: () => <HeaderWithLogo title="ShopApp" />
        }}
      />
      <Stack.Screen name='HomeProductDetails' component={ProductDetailsScreen} options={{ title: 'Détail produit' }} />
      <Stack.Screen name='HomeCheckout' component={CheckoutScreen} options={{ title: 'Paiement' }} />
    </Stack.Navigator>
  );
}

/* 📂 Stack Catégories - Filtrage par catégorie */
function CategoriesStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name='Categories' component={CategoriesScreen} options={{ title: 'Catégories' }} />
      <Stack.Screen name='CategoryProducts' component={CategoryProductsScreen} options={({ route }) => ({ title: route.params?.categorie })} />
      <Stack.Screen name='CategoryProductDetails' component={ProductDetailsScreen} options={{ title: 'Détail produit' }} />
    </Stack.Navigator>
  );
}

/* 🛒 Stack Panier - Voir et gérer les achats */
function CartStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name='Cart' component={CartScreen} options={{ title: 'Mon Panier' }} />
      <Stack.Screen name='CartCheckout' component={CheckoutScreen} options={{ title: 'Paiement' }} />
    </Stack.Navigator>
  );
}

/* 👤 Stack Profil - Infos utilisateur et paramètres */
function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name='Profile' component={ProfileScreen} options={{ title: 'Mon Profil' }} />
      <Stack.Screen name='Settings' component={SettingsScreen} options={{ title: 'Paramètres' }} />
      <Stack.Screen name='EditProfile' component={EditProfileScreen} options={{ title: 'Modifier le profil' }} />
      <Stack.Screen name='Orders' component={OrdersScreen} options={{ title: 'Mes commandes' }} />
      <Stack.Screen name='Favorites' component={FavoritesScreen} options={{ title: 'Mes favoris' }} />
      <Stack.Screen name='Payment' component={PaymentScreen} options={{ title: 'Moyens de paiement' }} />
      <Stack.Screen name='Addresses' component={AddressesScreen} options={{ title: 'Adresses de livraison' }} />
    </Stack.Navigator>
  );
}

// ============================================
// TAB NAVIGATOR (4 onglets en bas)
// ============================================

/* Navigation par onglets avec affichage des icônes */
function MainTabs() {
  // Récupérer le nombre total d'articles pour le badge
  const { getTotalItems } = useCart();
  const cartCount = getTotalItems();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1A73E8',
        tabBarInactiveTintColor: 'gray',
        tabBarIcon: ({ focused, color, size }) => {
          // Afficher icône appropriée (remplie ou outline si active/inactive)
          const icons = {
            Accueil: focused ? 'home' : 'home-outline',
            Categories: focused ? 'grid' : 'grid-outline',
            Panier: focused ? 'cart' : 'cart-outline',
            Profil: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      {/* 🏠 Onglet Accueil */}
      <Tab.Screen name='Accueil' component={HomeStack} />

      {/* 📂 Onglet Catégories */}
      <Tab.Screen name='Categories' component={CategoriesStack} />

      {/* 🛒 Onglet Panier avec badge nombre articles */}
      <Tab.Screen name='Panier' component={CartStack}
        options={{ tabBarBadge: cartCount > 0 ? cartCount : undefined }} />

      {/* 👤 Onglet Profil */}
      <Tab.Screen name='Profil' component={ProfileStack} />
    </Tab.Navigator>
  );
}

// ============================================
// ENTRY POINT - Fournisseurs contextes + Navigation
// ============================================

/* Composant intermédiaire pour accéder aux toasts */
function AppContent() {
  // Accéder aux notifications toast
  const { toasts } = useToastNotification();

  return (
    <>
      {/* Navigation principale */}
      <NavigationContainer>
        <MainTabs />
      </NavigationContainer>

      {/* Affichage des notifications toast */}
      <ToastContainer toasts={toasts} />
    </>
  );
}

/**
 * 🚀 Application ROOT - Enrobage avec tous les providers
 * Ordre d'enrobage important:
 * 1. ThemeProvider (couleurs disponibles partout)
 * 2. CartProvider (panier disponible partout)
 * 3. ToastProvider (notifications disponibles partout)
 * 4. AppContent (vraie navigation + UI)
 */
export default function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <UserProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </UserProvider>
      </CartProvider>
    </ThemeProvider>
  );
}
