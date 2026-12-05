import { useMemo } from 'react';
import { categories, products } from '../../data/products';
import type { CategoryId } from '../../types';
import { ProductCard } from '../ProductCard/ProductCard';
import styles from './ProductGrid.module.css';

interface ProductGridProps {
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
}

export function ProductGrid({ activeCategory, onCategoryChange }: ProductGridProps) {
  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) => activeCategory === 'all' || product.category === activeCategory,
      ),
    [activeCategory],
  );

  return (
    <section className="section sectionAlt" id="cakes">
      <div className="wrap">
        <div className="sectionHead">
          <div>
            <p className="eyebrow">Витрина</p>
            <h2 className="sectionTitle">Моё меню</h2>
            <p className="sectionLead">
              Торты — по весу, цена за килограмм. Пирожные и тарталетки — поштучно. Вес и состав
              обсудим в переписке.
            </p>
          </div>

          <div className={styles.filters} role="group" aria-label="Фильтр десертов по категории">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`${styles.chip} ${
                  activeCategory === category.id ? styles.chipActive : ''
                }`}
                onClick={() => onCategoryChange(category.id)}
                aria-pressed={activeCategory === category.id}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.grid}>
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {visibleProducts.length === 0 && (
          <p className={styles.empty}>В этой категории пока нет десертов.</p>
        )}
      </div>
    </section>
  );
}
