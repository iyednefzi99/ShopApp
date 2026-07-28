import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { products as localProducts } from '../data/products';
import { fetchProductsFromApi } from '../services/api';

const ProductsContext = createContext();

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  // 'api' = catalogue DummyJSON, 'local' = fallback data/products.js
  const [source, setSource] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const apiProducts = await fetchProductsFromApi();
      setProducts(apiProducts);
      setSource('api');
    } catch (error) {
      // Réseau indisponible ou API en panne : catalogue local embarqué.
      setProducts(localProducts);
      setSource('local');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = useMemo(
    () => [...new Set(products.map(p => p.categorie))],
    [products]
  );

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
