import { useCallback, useState } from 'react';
import { Announcement } from './components/Announcement/Announcement';
import { CartDrawer } from './components/CartDrawer/CartDrawer';
import { Delivery } from './components/Delivery/Delivery';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { Hero } from './components/Hero/Hero';
import { HowToOrder } from './components/HowToOrder/HowToOrder';
import { ProductGrid } from './components/ProductGrid/ProductGrid';
import { Story } from './components/Story/Story';
import { CartProvider } from './context/CartProvider';
import { ToastProvider } from './context/ToastProvider';
import type { CategoryId } from './types';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');

  const handleFooterCategory = useCallback((category: CategoryId) => {
    setActiveCategory(category);
    document.getElementById('cakes')?.scrollIntoView({ behavior: 'smooth' });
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
          <ProductGrid activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
          <Story />
          <HowToOrder />
          <Delivery />
        </main>

        <Footer onSelectCategory={handleFooterCategory} />
        <CartDrawer />
      </ToastProvider>
    </CartProvider>
  );
}
