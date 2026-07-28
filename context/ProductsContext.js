import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { products as localProducts } from '../data/products';
import { fetchProductsFromApi, CATEGORY_ORDER } from '../services/api';

const ProductsContext = createContext();

const CACHE_KEY = 'productsCacheV1';

const ORDER_RANK = new Map(CATEGORY_ORDER.map((c, i) => [c, i]));
const rankOf = (c) => (ORDER_RANK.has(c) ? ORDER_RANK.get(c) : Number.MAX_SAFE_INTEGER);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  // 'api' = DummyJSON, 'cache' = dernier fetch réussi, 'local' = data/products.js
  const [source, setSource] = useState(null);

  // Seule la requête la plus récente a le droit de publier : sans cela, un
  // pull-to-refresh lancé pendant le chargement initial fait courir deux fetch,
  // et le plus lent écrase le plus récent tout en coupant le spinner trop tôt.
  const requestId = useRef(0);
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const loadProducts = useCallback(async () => {
    const id = ++requestId.current;
    const isStale = () => !mounted.current || id !== requestId.current;

    setLoading(true);
    try {
      const apiProducts = await fetchProductsFromApi();
      if (isStale()) return;
      setProducts(apiProducts);
      setSource('api');
      // Best-effort : un cache non écrit ne doit pas faire échouer le chargement.
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(apiProducts)).catch(() => {});
    } catch (error) {
      // Réseau indisponible ou API en panne : on retombe sur le dernier
      // catalogue distant connu, et seulement ensuite sur le catalogue embarqué.
      let cached = null;
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) cached = JSON.parse(raw);
      } catch (cacheError) {
        cached = null;
      }
      if (isStale()) return;
      if (Array.isArray(cached) && cached.length > 0) {
        setProducts(cached);
        setSource('cache');
      } else {
        setProducts(localProducts);
        setSource('local');
      }
    } finally {
      if (!isStale()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = useMemo(() => {
    const present = [...new Set(products.map(p => p.categorie))];
    return present.sort(
      (a, b) => rankOf(a) - rankOf(b) || a.localeCompare(b, 'fr')
    );
  }, [products]);

  return (
    <ProductsContext.Provider
      value={{ products, categories, loading, source, refresh: loadProducts }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error('useProducts doit être utilisé dans un ProductsProvider');
  }
  return context;
}
