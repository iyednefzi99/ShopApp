/**
 * 📱 Point d'entrée de l'application ShopApp
 * Ce fichier est le point d'entrée principal de l'application React Native
 * Il enregistre le composant racine auprès d'Expo
 */

import { registerRootComponent } from 'expo';
import App from './App';

// Enregistrer le composant racine
// registerRootComponent appelle AppRegistry.registerComponent('main', () => App)
// Cela garantit que l'environnement est correctement configuré
// que ce soit dans Expo Go ou dans un build natif
registerRootComponent(App);
