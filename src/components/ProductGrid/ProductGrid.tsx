import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { categories, products } from '../../data/products';
import type { CategoryId } from '../../types';
import { ProductCard } from '../ProductCard/ProductCard';
import styles from './ProductGrid.module.css';

const LEAD = 'Торты — за килограмм, остальное — поштучно.';

interface ProductGridProps {
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getHeaderHeight(): number {
  const header = document.querySelector<HTMLElement>('header');
  return header ? header.getBoundingClientRect().height : 75;
}

function isBarStuck(bar: HTMLElement | null): boolean {
  if (!bar) {
    return false;
  }

  const headerHeight = getHeaderHeight();
  const rect = bar.getBoundingClientRect();

  return rect.top <= headerHeight + 1 && rect.bottom > headerHeight + 1;
}

export function ProductGrid({ activeCategory, onCategoryChange }: ProductGridProps) {
  const [stuck, setStuck] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef(false);

  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) => activeCategory === 'all' || product.category === activeCategory,
      ),
    [activeCategory],
  );

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setStuck(isBarStuck(barRef.current));
    };

    const requestUpdate = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  useLayoutEffect(() => {
    setStuck(isBarStuck(barRef.current));

    const scroller = filtersRef.current;
    if (scroller) {
      const active = scroller.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (active && scroller.scrollWidth > scroller.clientWidth + 1) {
        const scrollerRect = scroller.getBoundingClientRect();
        const activeRect = active.getBoundingClientRect();
        const edge = 14;
        let delta = 0;

        if (activeRect.left < scrollerRect.left + edge) {
          delta = activeRect.left - scrollerRect.left - edge;
        } else if (activeRect.right > scrollerRect.right - edge) {
          delta = activeRect.right - scrollerRect.right + edge;
        }

        if (delta !== 0) {
          scroller.scrollBy({
            left: delta,
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          });
        }
      }
    }

    if (!pendingScroll.current) {
      return;
    }

    pendingScroll.current = false;
    const bar = barRef.current;
    const grid = gridRef.current;

    if (!bar || !grid) {
      return;
    }

    const offsetBottom = bar.getBoundingClientRect().bottom;
    const top = window.scrollY + grid.getBoundingClientRect().top - offsetBottom - 24;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [activeCategory]);

  function handleCategoryChange(category: CategoryId) {
    if (category === activeCategory) {
      return;
    }

    const bar = barRef.current;
    const section = sectionRef.current;
    let shouldScroll = false;

    if (bar && section && isBarStuck(bar)) {
      const headerHeight = getHeaderHeight();
      const rect = bar.getBoundingClientRect();
      shouldScroll = section.getBoundingClientRect().bottom > headerHeight + rect.height + 1;
    }

    pendingScroll.current = shouldScroll;
    onCategoryChange(category);
  }

  return (
    <section ref={sectionRef} className={`section sectionAlt ${styles.catalog}`} id="cakes">
      <div className="wrap">
        <div className={`sectionHead ${styles.head}`}>
          <div>
            <p className="eyebrow">Витрина</p>
            <h2 className="sectionTitle">Моё меню</h2>
            <p className="sectionLead">{LEAD}</p>
          </div>
        </div>

        <div
          ref={barRef}
          className={`${styles.filterBar}${stuck ? ` ${styles.filterBarStuck}` : ''}`}
        >
          <div className={styles.context} aria-hidden="true">
            <span className={styles.contextTitle}>Моё меню</span>
            <span className={styles.contextLead}>{LEAD}</span>
          </div>

          <div
            ref={filtersRef}
            className={styles.filters}
            role="group"
            aria-label="Фильтр десертов по категории"
          >
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`${styles.chip} ${
                  activeCategory === category.id ? styles.chipActive : ''
                }`}
                onClick={() => handleCategoryChange(category.id)}
                aria-pressed={activeCategory === category.id}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <div ref={gridRef} className={styles.grid}>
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
