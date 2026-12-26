import { useCallback, useRef, useState } from 'react';
import { Announcement } from './components/Announcement/Announcement';
import { CartDrawer } from './components/CartDrawer/CartDrawer';
import { Delivery } from './components/Delivery/Delivery';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { Hero } from './components/Hero/Hero';
import { HowToOrder } from './components/HowToOrder/HowToOrder';
import { ProductGrid } from './components/ProductGrid/ProductGrid';
import { CartProvider } from './context/CartProvider';
import { ToastProvider } from './context/ToastProvider';
import type { CatalogNavigationRequest, CategoryId } from './types';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [navigationRequest, setNavigationRequest] = useState<CatalogNavigationRequest | null>(null);
  const nonceRef = useRef(0);

  const handleFooterCategory = useCallback((category: CategoryId) => {
    setActiveCategory(category);
    nonceRef.current += 1;
    setNavigationRequest({ category, nonce: nonceRef.current });
  }, []);

  return (
    <CartProvider>
      <ToastProvider>
        <a className="skipLink" href="#cakes">
          Перейти к меню
        </a>

        <Announcement />
        <Header />

        <main>
          <Hero />
          <ProductGrid
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            navigationRequest={navigationRequest}
          />
          <HowToOrder />
          <Delivery />
        </main>

        <Footer onSelectCategory={handleFooterCategory} />
        <CartDrawer />
      </ToastProvider>
    </CartProvider>
  );
}
