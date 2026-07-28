# 📱 ShopApp - Application E-Commerce React Native

<div align="center">

![ShopApp Logo](./assets/icon.png)

**Catalogue distant • Favoris persistants • Commandes sauvegardées • Mode sombre • Notifications**

</div>

## 📌 Vue d'ensemble

Application mobile e-commerce construite avec React Native et Expo. Boutique complète avec catalogue chargé depuis une API distante, panier persistant, système de favoris, historique des commandes, gestion des paiements/adresses, mode sombre/clair et notifications toast.

**Version**: 1.0.0 | **Plateformes**: Android, iOS, Web

📖 [ROADMAP.md](ROADMAP.md) - évolutions prévues · [COMPTE_RENDU.md](COMPTE_RENDU.md) - rapport projet

---

## 🎯 Fonctionnalités

### 🏪 Boutique & Produits
- **Catalogue distant** chargé depuis DummyJSON, avec cache et repli local
- **Recherche temps réel** avec filtrage instantané
- **Catégories dynamiques** déduites du catalogue, ordre d'affichage stable
- **Détails produit** complets (description, prix, image, rating, stock)
- **Gestion images robuste** - fallback emoji 📦 si l'URL échoue
- **Logo ShopApp** dans le header de l'accueil

### ❤️ Favoris
- **Toggle ❤️/🤍** depuis l'accueil et les listes de catégorie
- **Persistance AsyncStorage** (clé `userFavorites`)
- **Écran dédié** "Mes favoris" dans le profil
- **Actions directes**: voir détails, ajouter au panier, retirer
- **Compteur dynamique** dans les stats du profil

### 🛒 Panier
- **Ajout/suppression** avec notification toast
- **Modificateur de quantité** (+/-)
- **Total calculé** sur les prix TTC du catalogue
- **Badge dynamique** sur l'onglet Panier (avec libellé accessible)
- **Persistance AsyncStorage** - le panier survit au reload
- **Confirmation de suppression** pour éviter les erreurs

### 📦 Commandes
- **Création automatique** au checkout
- **Numéro généré** séquentiellement (`#ORD-001`, `#ORD-002`, …)
- **Statuts** (En préparation, En transit, Livré)
- **Persistance AsyncStorage** de l'historique
- **Accès** via "Mes commandes" dans le profil

### 💳 Paiement & Livraison
- **Résumé de commande** détaillé, avec ligne "dont TVA (20%)"
- **Moyen de paiement par défaut** affiché au checkout
- **Adresse de livraison par défaut** affichée au checkout
- **Gestion des cartes** et des **adresses** (listing + ajout/édition)
- **Boutons de repli** si aucun moyen de paiement ou aucune adresse

### 👤 Profil & Paramètres
- **Statistiques temps réel**: commandes, favoris, points
- **Édition du profil** avec validation complète
- **Mode sombre/clair** persistant
- **Toggle notifications** qui coupe réellement les toasts
- **À propos**, informations légales, support

### 🔔 Notifications
- **4 types**: succès ✅ (vert), erreur ❌ (rouge), avertissement ⚠️ (orange), info ℹ️ (bleu)
- **Contrôlées par les paramètres** - aucun toast si notifications désactivées
- **Durées**: 2.5 s, 3 s pour les erreurs
- **Design compact**, position top-center

---

## 🏗️ Architecture

### Structure des dossiers
```
ShopApp/
├── App.js                            # Point d'entrée : providers + navigation
├── index.js                          # Bootstrap Expo
├── package.json
│
├── context/                          # État global (Context API)
│   ├── ProductsContext.js            # 📦 Catalogue : API → cache → local
│   ├── CartContext.js                # 🛒 Panier (+ AsyncStorage)
│   ├── UserContext.js                # 👤 Profil, favoris, commandes, paiements, adresses
│   ├── ThemeContext.js               # 🎨 Thème clair/sombre (+ AsyncStorage)
│   └── ToastContext.js               # 🔔 Notifications (gated par les settings)
│
├── screens/                          # 13 écrans
│   ├── HomeScreen.js                 # 🏠 Accueil : hero, recherche, grille produits
│   ├── ProductDetailsScreen.js       # 📄 Détails produit
│   ├── CartScreen.js                 # 🛒 Panier + quantités
│   ├── CheckoutScreen.js             # 💳 Résumé, paiement, création de commande
│   ├── CategoriesScreen.js           # 📂 Liste des catégories
│   ├── CategoryProductsScreen.js     # 📂 Produits filtrés + favoris
│   ├── ProfileScreen.js              # 👤 Profil + stats + "Mes données"
│   ├── FavoritesScreen.js            # ❤️ Liste des favoris
│   ├── OrdersScreen.js               # 📦 Historique des commandes
│   ├── SettingsScreen.js             # ⚙️ Paramètres
│   ├── EditProfileScreen.js          # ✏️ Édition profil + validation
│   ├── PaymentScreen.js              # 💰 Moyens de paiement
│   └── AddressesScreen.js            # 📍 Adresses de livraison
│
├── components/
│   ├── HeroSection.js                # 🎠 Bandeau promo de l'accueil
│   ├── LogoComponent.js              # 🏪 Variantes de logo réutilisables
│   └── ToastContainer.js             # 🔔 Rendu des notifications
│
├── services/
│   └── api.js                        # 🌐 Client DummyJSON + mapping catégories
│
├── data/
│   └── products.js                   # 📊 Catalogue local de repli (104 produits)
│
├── constants/
│   └── theme.js                      # 🎨 Design system (couleurs, spacing, typo)
│
├── utils/
│   └── Toast.js                      # 🔧 Hook interne de la file de toasts
│
├── assets/                           # Images (icon, adaptive-icon, splash)
└── screenshots/                      # Captures générées, non versionné
```

### Stack des providers
```
App.js
└─ ThemeProvider 🎨        (thème + persistance)
   └─ ProductsProvider 📦  (catalogue distant + cache)
      └─ CartProvider 🛒   (panier + persistance)
         └─ UserProvider 👤 (profil, favoris, commandes, settings)
            └─ ToastProvider 🔔 (notifications)
               └─ Navigation 📱 (4 onglets)
```

**⚠️ L'ordre compte**: `ThemeProvider` en premier (couleurs globales), et `UserProvider` **avant** `ToastProvider` — `ToastContext` lit `settings.notifications` pour décider d'afficher ou non un toast.

### Navigation (4 onglets)
```
Tab Navigator
├─ 🏠 Accueil (HomeStack)
│  ├─ HomeScreen · HomeProductDetails · HomeCheckout
├─ 📂 Catégories (CategoriesStack)
│  ├─ CategoriesScreen · CategoryProducts · CategoryProductDetails
├─ 🛒 Panier (CartStack) [badge : nombre d'articles]
│  ├─ CartScreen · CartCheckout
└─ 👤 Profil (ProfileStack)
   ├─ ProfileScreen · Settings · EditProfile
   └─ Orders · Favorites · Payment · Addresses
```

---

## ⚙️ Gestion d'état

### ProductsContext
Charge le catalogue et expose son origine, pour que l'UI puisse signaler un mode dégradé.
```javascript
const {
  products,     // Array<produit>
  categories,   // Array<string> — catégories présentes, ordre canonique
  loading,      // Boolean
  source,       // 'api' | 'cache' | 'local'
  refresh       // () → relance le chargement (pull-to-refresh)
} = useProducts();
```

**Chaîne de repli**: API DummyJSON → cache AsyncStorage (`productsCacheV1`) → `data/products.js`. Un fetch obsolète (pull-to-refresh pendant le chargement initial) ne peut pas écraser le plus récent.

### CartContext
```javascript
const {
  cartItems,        // Array<{id, nom, prix, quantity, ...}>
  addToCart,        // (product) → ajoute ou incrémente
  removeFromCart,   // (productId)
  updateQuantity,   // (productId, newQty)
  getTotal,         // () → somme prix × quantité (prix TTC)
  getTotalItems,    // () → nombre d'articles
  clearCart,        // ()
  loading           // Boolean → chargement AsyncStorage
} = useCart();
```

### UserContext
```javascript
const {
  user, updateUser,                              // 👤 profil
  favorites, addToFavorites,                     // ❤️ favoris
  removeFromFavorites, isFavorite,
  orders, addOrder,                              // 📦 commandes
  paymentMethods, getDefaultPaymentMethod,       // 💳 paiement
  addresses, getDefaultAddress,                  // 📍 livraison
  settings                                       // ⚙️ {notifications, …}
} = useUser();
```

### ThemeContext
```javascript
const { isDarkMode, toggleTheme, currentTheme } = useTheme();
```

### ToastContext
```javascript
const {
  showSuccess,  // (msg, duration?) → ✅ vert, 2.5 s
  showError,    // (msg, duration?) → ❌ rouge, 3 s
  showWarning,  // (msg, duration?) → ⚠️ orange, 2.5 s
  showInfo,     // (msg, duration?) → ℹ️ bleu, 2.5 s
  toasts, removeToast
} = useToastNotification();
```

---

## 📊 Données & modèles

### Source du catalogue
`services/api.js` interroge DummyJSON, mappe les slugs anglais vers les catégories françaises de l'app et préfixe les ids (`dj-<id>`) pour ne pas entrer en collision avec le catalogue local — favoris et panier persistés référencent ces ids.

- **Timeout**: 8 s (`AbortController`)
- **Repli local**: `data/products.js`, 104 produits sur 14 catégories
- **Ordre des catégories**: `CATEGORY_ORDER` dans `services/api.js`

### Produit
```javascript
{
  id: "dj-1",                       // "dj-" pour les produits distants
  nom: "Essence Mascara Lash Princess",
  prix: 9.99,                       // TTC
  categorie: "Beauté",
  description: "...",
  image: "https://cdn.dummyjson.com/...",
  rating: 4.94,
  stock: 5
}
```

### Commande
```javascript
{
  id: 1712282400000,                // Date.now()
  number: "#ORD-001",               // séquentiel
  date: "5 avril 2026",             // toLocaleDateString('fr-FR')
  total: 1879.80,                   // TTC
  status: "En préparation",
  items: [ /* copie du panier */ ]
}
```

### Utilisateur (mock initial)
```javascript
{
  name: "Ahmed Ben Ali",
  email: "ahmed@example.com",
  phone: "+216 90 123 456",
  ville: "Tunis"
}
```

---

## 🛠️ Stack technique

| Couche | Technologie | Version |
|--------|-------------|---------|
| Framework | React Native | 0.81.5 |
| Build / runtime | Expo | ~54.0.33 |
| UI | React | 19.1.0 |
| Navigation | @react-navigation/native | ^7.2.2 |
| Stack navigator | @react-navigation/native-stack | ^7.14.10 |
| Tab navigator | @react-navigation/bottom-tabs | ^7.15.9 |
| État | React Context API | built-in |
| Stockage | @react-native-async-storage/async-storage | ^2.2.0 |
| Dégradés | expo-linear-gradient | ~15.0.8 |
| Icônes | @expo/vector-icons (Ionicons) | built-in |
| Tests E2E | playwright (dev) | ^1.62.0 |

---

## 🚀 Installation & démarrage

### Prérequis
- Node.js ≥ 16, npm ≥ 8
- Expo CLI (`npx expo` suffit, pas d'install globale nécessaire)
- Optionnel : l'app **Expo Go** sur téléphone

### Installation
```bash
cd ShopApp
npm install
```

### Lancer
```bash
npm start          # serveur Expo (mode interactif)
npm run android    # émulateur Android
npm run ios        # simulateur iOS (macOS)
npm run web        # navigateur
```

### Sur téléphone
1. Installer **Expo Go** (Play Store / App Store)
2. Scanner le QR code affiché dans le terminal
3. L'app démarre en ~10 secondes

### Raccourcis du terminal Expo
| Touche | Effet |
|--------|-------|
| `r` | Recharger le bundle |
| `d` | Ouvrir les DevTools |
| `a` / `i` / `w` | Android / iOS / Web |
| `Ctrl+C` | Quitter |

---

## 🎨 Design system

`constants/theme.js` centralise les tokens. Aucune valeur en dur dans les écrans.

| Export | Contenu |
|--------|---------|
| `LIGHT_COLORS` / `DARK_COLORS` | Les deux palettes complètes |
| `COLORS` | Alias de `LIGHT_COLORS` (défaut) |
| `FONTS` / `SIZES` | Typographie et tailles |
| `SPACING` | Échelle d'espacement (ramp unique) |
| `RADIUS` / `SHADOWS` | Rayons et élévations |
| `TOUCH_TARGET` / `hitSlopFor()` | Cible tactile min. 44 px |

```javascript
// Thème clair                    // Thème sombre
background: "#F5F5F5"             background: "#0F172A"
surface:    "#FFFFFF"             surface:    "#1E293B"
text:       "#1F2937"             text:       "#F1F5F9"
textMuted:  "#6B7280"             textMuted:  "#CBD5E1"
```

Les couleurs se lisent via `useTheme().currentTheme`, jamais via un import statique : c'est ce qui permet la bascule instantanée sur tous les écrans. Le `NavigationContainer` reçoit lui aussi la palette active, pour éviter un flash de la mauvaise couleur pendant les transitions.

---

## ✨ Détails d'implémentation

### Validation du formulaire profil
| Champ | Règle | Exemple valide |
|-------|-------|----------------|
| Nom | ≥ 3 caractères | "Ahmed Ben Ali" |
| Email | Regex format email | "user@example.com" |
| Téléphone | Regex téléphone | "+216 90 123 456" |
| Ville | ≥ 2 caractères | "Tunis" |

Messages d'erreur en rouge sous le champ, bouton de sauvegarde désactivé tant qu'une erreur subsiste, écriture immédiate en `UserContext` + AsyncStorage.

### Calcul du panier
Les prix du catalogue sont **TTC**. `getTotal()` renvoie donc directement le montant à payer ; le checkout affiche la TVA en information (`dont TVA (20%)` = `total - total / 1.2`), il ne l'ajoute pas.

### États de chargement
```javascript
<TouchableOpacity disabled={loading}>
  {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text>Ajouter au panier</Text>}
</TouchableOpacity>
```
Utilisé dans `ProductDetailsScreen`, `CheckoutScreen`, `EditProfileScreen`.

### Images
Erreur de chargement → emoji 📦 sur fond neutre. Pas de crash, dégradation propre.

### Accessibilité
Cibles tactiles de 44 px minimum (`TOUCH_TARGET`, `hitSlopFor()`), rôles `header` sur les titres de section, et le badge du panier est répété dans le libellé de l'onglet (`tabBarAccessibilityLabel`) car un badge seul n'est pas annoncé.

---

## 📸 Captures

`screenshots/` n'est pas versionné : le dossier est généré localement par le driver de la skill `run-shopapp`.

```bash
node .claude/skills/run-shopapp/driver.mjs
```

Cela produit 14 captures couvrant 12 des 13 écrans — accueil, catégories, panier, profil, détail produit, checkout, édition profil, commandes, favoris, paiement, adresses, paramètres — plus deux états (toast d'ajout, panier rempli). `CategoryProductsScreen` n'est couvert par aucun flow.

---

## 🐛 Dépannage

| Problème | Cause probable | Solution |
|----------|----------------|----------|
| Rien ne s'affiche | Dépendances corrompues | `rm -rf node_modules && npm install && npm start` |
| Produits en 📦 | URL d'image inaccessible | Normal, c'est le fallback |
| Catalogue figé / anciens produits | API injoignable, repli sur le cache | Vérifier le réseau ; `source` vaut `cache` ou `local` |
| Toasts invisibles | Notifications désactivées | Profil → Paramètres → activer les notifications |
| Dark mode non appliqué | Écran qui n'utilise pas `useTheme()` | Lire les couleurs via `currentTheme`, pas via `COLORS` |
| Favoris / commandes perdus au reload | AsyncStorage absent | `npm install @react-native-async-storage/async-storage` |
| "AsyncStorage native module is null" | Module natif non lié | `UserContext` bascule sur un stockage mémoire ; l'app marche, mais sans persistance au redémarrage |

---

## 📝 Conventions de code

| Type | Convention | Exemple |
|------|------------|---------|
| Composants | PascalCase | `HomeScreen`, `ToastContainer` |
| Fonctions | camelCase | `handleAddToCart`, `getTotal` |
| Variables | camelCase | `cartItems`, `isDarkMode` |
| Constantes | UPPER_SNAKE_CASE | `CACHE_KEY`, `SPACING` |
| Fichiers | PascalCase (`.js`) | `UserContext.js` |

**Commentaires**: courts, et destinés à expliquer *pourquoi* — pas à paraphraser la ligne suivante. La base est mixte français/anglais ; le code récent est plutôt en anglais.

**Ordre des imports**: React/React Native → navigation → contextes → écrans/composants → services/utils/constants.

**Autres règles**: destructuring des hooks en tête de composant, validation systématique des saisies, `try/catch` sur tout accès AsyncStorage, styles via `StyleSheet.create` dérivés du thème (`getStyles(currentTheme)` mémoïsé).

---

## 📄 Licence & crédits

Projet pédagogique — DSI L3 EAD, S5 (Avril 2026)
Développeur : étudiant, atelier React Native

---

<div align="center">

**ShopApp** · Made with React Native 💚

</div>
