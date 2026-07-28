import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Image, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { CartProvider, useCart } from './context/CartContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider, useToastNotification } from './context/ToastContext';
import { ProductsProvider } from './context/ProductsContext';

import ToastContainer from './components/ToastContainer';

import HomeScreen from './screens/HomeScreen';
import ProductDetailsScreen from './screens/ProductDetailsScreen';
import CheckoutScreen from './screens/CheckoutScreen';

import CategoriesScreen from './screens/CategoriesScreen';
import CategoryProductsScreen from './screens/CategoryProductsScreen';

import CartScreen from './screens/CartScreen';

import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import OrdersScreen from './screens/OrdersScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import PaymentScreen from './screens/PaymentScreen';
import AddressesScreen from './screens/AddressesScreen';
import { UserProvider } from './context/UserContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Options are built from the active palette so headers follow dark mode
// (the old static COLORS version left light-indigo headers on dark screens).
const useStackOptions = () => {
  const { currentTheme } = useTheme();
  return {
    headerStyle: { backgroundColor: currentTheme.primaryDark },
    headerTintColor: '#fff',
    headerTitleAlign: 'center',
  };
};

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

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={useStackOptions()}>
      <Stack.Screen
        name='Home'
        component={HomeScreen}
        options={{ headerTitle: () => <HeaderWithLogo title="ShopApp" /> }}
      />
      <Stack.Screen name='HomeProductDetails' component={ProductDetailsScreen} options={{ title: 'Détail produit' }} />
      <Stack.Screen name='HomeCheckout' component={CheckoutScreen} options={{ title: 'Paiement' }} />
    </Stack.Navigator>
  );
}

function CategoriesStack() {
  return (
    <Stack.Navigator screenOptions={useStackOptions()}>
      <Stack.Screen name='Categories' component={CategoriesScreen} options={{ title: 'Catégories' }} />
      <Stack.Screen name='CategoryProducts' component={CategoryProductsScreen} options={({ route }) => ({ title: route.params?.categorie })} />
      <Stack.Screen name='CategoryProductDetails' component={ProductDetailsScreen} options={{ title: 'Détail produit' }} />
    </Stack.Navigator>
  );
}

function CartStack() {
  return (
    <Stack.Navigator screenOptions={useStackOptions()}>
      <Stack.Screen name='Cart' component={CartScreen} options={{ title: 'Mon Panier' }} />
      <Stack.Screen name='CartCheckout' component={CheckoutScreen} options={{ title: 'Paiement' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={useStackOptions()}>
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

function MainTabs() {
  const { getTotalItems } = useCart();
  const { currentTheme } = useTheme();
  const cartCount = getTotalItems();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: currentTheme.primary,
        tabBarInactiveTintColor: currentTheme.textMuted,
        tabBarStyle: {
          backgroundColor: currentTheme.surface,
          borderTopColor: currentTheme.border,
        },
        tabBarBadgeStyle: {
          backgroundColor: currentTheme.secondary,
          color: '#fff',
        },
        tabBarIcon: ({ focused, color, size }) => {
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
      <Tab.Screen name='Accueil' component={HomeStack} />
      <Tab.Screen name='Categories' component={CategoriesStack} />
      <Tab.Screen name='Panier' component={CartStack}
        options={{
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          // The badge is not announced on its own, so fold the count into the tab label.
          tabBarAccessibilityLabel: cartCount > 0
            ? `Panier, ${cartCount} article${cartCount > 1 ? 's' : ''}`
            : 'Panier, vide',
        }} />
      <Tab.Screen name='Profil' component={ProfileStack} />
    </Tab.Navigator>
  );
}

function AppContent() {
  const { toasts } = useToastNotification();
  const { isDarkMode, currentTheme } = useTheme();

  // Align the navigator's own colors (screen background, header text fallback)
  // with the active palette so screen transitions don't flash the wrong theme.
  const navTheme = {
    ...(isDarkMode ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDarkMode ? DarkTheme : DefaultTheme).colors,
      primary: currentTheme.primary,
      background: currentTheme.background,
      card: currentTheme.surface,
      text: currentTheme.text,
      border: currentTheme.border,
    },
  };

  return (
    <>
      {/* Headers are indigo in both themes, so light (white) icons always fit. */}
      <StatusBar style="light" />
      <NavigationContainer theme={navTheme}>
        <MainTabs />
      </NavigationContainer>
      <ToastContainer toasts={toasts} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ProductsProvider>
        <CartProvider>
          <UserProvider>
            <ToastProvider>
              <AppContent />
            </ToastProvider>
          </UserProvider>
        </CartProvider>
      </ProductsProvider>
    </ThemeProvider>
  );
}
