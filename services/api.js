// Client DummyJSON : récupère le catalogue distant et le convertit au format
// produit de l'app ({id, nom, prix, categorie, description, image}).
// Les catégories DummyJSON (slugs anglais) sont rapprochées des catégories
// françaises existantes pour conserver l'UX et les icônes de CategoriesScreen.

const API_URL =
  'https://dummyjson.com/products?limit=0&select=id,title,price,description,category,thumbnail,rating,stock';
const TIMEOUT_MS = 8000;

const CATEGORY_FR = {
  smartphones: 'Électronique',
  laptops: 'Électronique',
  tablets: 'Électronique',
  'mobile-accessories': 'Électronique',
  'mens-shirts': 'Vêtements',
  'mens-shoes': 'Vêtements',
  'womens-dresses': 'Vêtements',
  'womens-shoes': 'Vêtements',
  tops: 'Vêtements',
  'mens-watches': 'Accessoires',
  'womens-watches': 'Accessoires',
  'womens-bags': 'Accessoires',
  'womens-jewellery': 'Accessoires',
  sunglasses: 'Accessoires',
  furniture: 'Maison',
  'home-decoration': 'Maison',
  'kitchen-accessories': 'Maison',
  'sports-accessories': 'Sport',
  beauty: 'Beauté',
  fragrances: 'Beauté',
  'skin-care': 'Beauté',
  groceries: 'Alimentation',
  motorcycle: 'Auto-Moto',
  vehicle: 'Auto-Moto',
};

// Ordre d'affichage canonique des catégories. Sans lui, l'ordre dépend de
// l'ordre des produits renvoyés par l'API et change d'un chargement à l'autre.
// Inclut aussi les catégories qui n'existent que dans le catalogue local.
export const CATEGORY_ORDER = [
  'Électronique',
  'Vêtements',
  'Accessoires',
  'Maison',
  'Sport',
  'Beauté',
  'Alimentation',
  'Auto-Moto',
  'Livres',
  'Jardinage',
  'Animaux',
  'Bricolage',
  'Enfants',
  'Voyage',
  'Divers',
];

const toAppProduct = (p) => ({
  // Préfixe pour ne pas entrer en collision avec les ids du catalogue local :
  // favoris et panier persistés en AsyncStorage référencent ces ids.
  id: `dj-${p.id}`,
  nom: p.title,
  prix: p.price,
  categorie: CATEGORY_FR[p.category] || 'Divers',
  description: p.description,
  image: p.thumbnail,
  rating: p.rating,
  stock: p.stock,
});

export async function fetchProductsFromApi() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(API_URL, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data.products) || data.products.length === 0) {
      throw new Error('Réponse API vide');
    }
    return data.products.map(toAppProduct);
  } finally {
    clearTimeout(timer);
  }
}
