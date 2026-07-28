# 🗺️ ROADMAP - ShopApp

Source unique des évolutions prévues pour ShopApp. Toute nouvelle idée se pose ici, pas dans le README.

📖 Voir aussi : [README.md](README.md) (vue d'ensemble technique) · [COMPTE_RENDU.md](COMPTE_RENDU.md) (rapport projet)

---

## ✅ Déjà livré

Pour éviter de re-planifier l'existant :

- **Panier persistant** - AsyncStorage, survit au reload (`context/CartContext.js`)
- **Favoris persistants** - clé `userFavorites`, sauvegarde à chaque ajout/retrait (`context/UserContext.js`)
- **Commandes persistantes** - historique conservé après fermeture de l'app (`context/UserContext.js`)
- **Dark mode persistant** - thème restauré au démarrage (`context/ThemeContext.js`)
- **Notifications toast** - gérées par les settings utilisateur (`context/ToastContext.js`)
- **Validation formulaire** - profil et checkout
- **Catalogue distant** - produits chargés depuis DummyJSON avec fallback local (`services/api.js`, `context/ProductsContext.js`)

---

## 🟢 Court terme

Réalisable tout de suite, sans serveur.

- [ ] **Search debouncing** - le filtre se déclenche à chaque frappe dans `screens/HomeScreen.js` ; ajouter un délai de ~300 ms évite de refiltrer la liste entière à chaque caractère.
- [ ] **Filtres avancés** - prix, rating, catégorie sur la liste produits ; les champs `price` et `rating` sont déjà présents dans les données DummyJSON.
- [ ] **Error Boundaries** - aucun `componentDidCatch` dans le projet aujourd'hui : une erreur de rendu casse toute l'app. Wrapper global à poser dans `App.js`.
- [ ] **Animations de transition** - transitions entre écrans et sur l'ajout au panier, pour un rendu moins abrupt.
- [ ] **Wishlist distincte des favoris** - les favoris existent déjà ; la wishlist est un second usage (intention d'achat, partage) qui mérite sa propre liste.
- [ ] **Offline mode complet** - cache des produits + file d'attente des actions faites hors connexion, rejouées au retour du réseau. Le fallback local de `services/api.js` en est la première brique.

---

## 🟡 Moyen terme

Nécessite un backend propre. DummyJSON est une API tierce en lecture seule : rien d'écrit côté serveur n'est possible sans cette étape.

- [ ] **Backend API (Node.js/Express)** - endpoints produits, commandes, utilisateurs ; remplace progressivement `services/api.js`.
- [ ] **Base de données (MongoDB ou Firebase)** - persistance réelle, partagée entre appareils, là où AsyncStorage est local au téléphone.
- [ ] **Authentification réelle (login/signup, JWT)** - remplace l'utilisateur mock de `context/UserContext.js` ; prérequis de tout ce qui touche à un compte.
- [ ] **Notifications push (FCM)** - suivi de commande, promos. Distinct des toasts in-app déjà en place.
- [ ] **Reviews / ratings produits** - lecture possible via l'API actuelle, mais écrire un avis demande un backend et un compte.

---

## 🔴 Long terme

Dépend du moyen terme, en particulier de l'auth et du backend.

- [ ] **Payment Gateway (Stripe/PayPal)** - le checkout simule aujourd'hui le paiement (`screens/CheckoutScreen.js`) ; un vrai paiement impose un serveur pour les clés secrètes.
- [ ] **Map intégrée (livraison)** - suivi de commande sur carte, avec adresse et position du livreur.
- [ ] **Chat support temps réel** - WebSocket ou service tiers, adossé au compte utilisateur.
- [ ] **Analytics tracking** - événements de navigation et de conversion pour piloter les priorités.
- [ ] **Recommandations ML** - « vous aimerez aussi », entraîné sur l'historique de commandes.
- [ ] **AR try-on** - essayage vêtements/accessoires en réalité augmentée ; le plus lourd, à garder pour la fin.

---

## 📊 Synthèse

| Item | Horizon | Dépend de | Effort |
|------|---------|-----------|--------|
| Search debouncing | 🟢 Court | — | S |
| Filtres avancés | 🟢 Court | — | M |
| Error Boundaries | 🟢 Court | — | S |
| Animations transitions | 🟢 Court | — | M |
| Wishlist distincte | 🟢 Court | — | M |
| Offline mode complet | 🟢 Court | — | L |
| Backend API | 🟡 Moyen | — | L |
| Base de données | 🟡 Moyen | Backend API | M |
| Authentification JWT | 🟡 Moyen | Backend + BDD | L |
| Notifications push | 🟡 Moyen | Backend | M |
| Reviews / ratings | 🟡 Moyen | Backend + Auth | M |
| Payment Gateway | 🔴 Long | Backend + Auth | L |
| Map livraison | 🔴 Long | Backend | M |
| Chat support | 🔴 Long | Backend + Auth | L |
| Analytics | 🔴 Long | — | M |
| Recommandations ML | 🔴 Long | Backend + BDD | XL |
| AR try-on | 🔴 Long | — | XL |

Effort : **S** < 1 j · **M** 1-3 j · **L** 1-2 sem · **XL** > 2 sem
