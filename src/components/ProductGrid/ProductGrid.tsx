import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { categories, products } from '../../data/products';
import type { CatalogNavigationRequest, CategoryId, Product } from '../../types';
import { ProductCard } from '../ProductCard/ProductCard';
import styles from './ProductGrid.module.css';

const LEAD = 'Торты — за килограмм, остальное — поштучно.';
const JUMP_GAP = 20;
const SPY_THRESHOLD = 28;
const CHIP_EDGE = 14;
const NAV_GOAL_TIMEOUT = 2200;

type SingleCategoryId = Exclude<CategoryId, 'all'>;

interface CategoryGroup {
  id: SingleCategoryId;
  label: string;
  items: Product[];
}

const GROUPS: CategoryGroup[] = categories.flatMap((category) =>
  category.id === 'all'
    ? []
    : [
        {
          id: category.id,
          label: category.label,
          items: products.filter((product) => product.category === category.id),
        },
      ],
);

interface ProductGridProps {
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
  navigationRequest: CatalogNavigationRequest | null;
}

function plural(count: number, forms: [string, string, string]): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return forms[0];
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return forms[1];
  }
  return forms[2];
}

function positionsLabel(count: number): string {
  return `${count} ${plural(count, ['позиция', 'позиции', 'позиций'])}`;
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

export function ProductGrid({
  activeCategory,
  onCategoryChange,
  navigationRequest,
}: ProductGridProps) {
  const [stuck, setStuck] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(activeCategory);
  const onCategoryChangeRef = useRef(onCategoryChange);
  const navGoalRef = useRef<number | null>(null);
  const navGoalTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    activeRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    onCategoryChangeRef.current = onCategoryChange;
  }, [onCategoryChange]);

  const clearNavGoal = useCallback(() => {
    navGoalRef.current = null;
    if (navGoalTimerRef.current !== undefined) {
      window.clearTimeout(navGoalTimerRef.current);
      navGoalTimerRef.current = undefined;
    }
  }, []);

  const startProgrammaticScroll = useCallback((top: number) => {
    const target = Math.max(0, top);

    if (Math.abs(window.scrollY - target) > 2) {
      navGoalRef.current = target;
      if (navGoalTimerRef.current !== undefined) {
        window.clearTimeout(navGoalTimerRef.current);
      }
      navGoalTimerRef.current = window.setTimeout(() => {
        navGoalRef.current = null;
        navGoalTimerRef.current = undefined;
      }, NAV_GOAL_TIMEOUT);
    }

    window.scrollTo({
      top: target,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, []);

  const getNavigationTop = useCallback((category: CategoryId): number | null => {
    const section = sectionRef.current;
    const bar = barRef.current;
    if (!section || !bar) {
      return null;
    }

    const headerHeight = getHeaderHeight();
    if (category === 'all') {
      return window.scrollY + section.getBoundingClientRect().top - headerHeight - 16;
    }

    const barBottom = headerHeight + bar.getBoundingClientRect().height;
    const group = section.querySelector<HTMLElement>(`[data-group="${category}"]`);
    if (!group) {
      return null;
    }

    return window.scrollY + group.getBoundingClientRect().top - barBottom - JUMP_GAP;
  }, []);

  useEffect(() => {
    let frame = 0;

    const runSpy = () => {
      if (navGoalRef.current !== null) {
        if (Math.abs(window.scrollY - navGoalRef.current) <= 3) {
          clearNavGoal();
        }
        return;
      }

      const section = sectionRef.current;
      const bar = barRef.current;
      if (!section || !bar) {
        return;
      }

      const barBottom = getHeaderHeight() + bar.getBoundingClientRect().height;
      const groups = section.querySelectorAll<HTMLElement>('[data-group]');
      let next: CategoryId = 'all';

      groups.forEach((group) => {
        if (group.getBoundingClientRect().top <= barBottom + SPY_THRESHOLD) {
          const groupId = group.dataset.group;
          if (groupId) {
            next = groupId as CategoryId;
          }
        }
      });

      if (next !== activeRef.current) {
        onCategoryChangeRef.current(next);
      }
    };

    const update = () => {
      frame = 0;
      const bar = barRef.current;
      if (!bar) {
        return;
      }

      setStuck(isBarStuck(bar));
      runSpy();
    };

    const requestUpdate = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    const releaseNavGoal = () => {
      if (navGoalRef.current !== null) {
        clearNavGoal();
      }
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    window.addEventListener('wheel', releaseNavGoal, { passive: true });
    window.addEventListener('touchstart', releaseNavGoal, { passive: true });

    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      window.removeEventListener('wheel', releaseNavGoal);
      window.removeEventListener('touchstart', releaseNavGoal);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
      clearNavGoal();
    };
  }, [clearNavGoal]);

  useEffect(() => {
    if (!navigationRequest) {
      return;
    }

    const top = getNavigationTop(navigationRequest.category);
    if (top === null) {
      return;
    }

    startProgrammaticScroll(top);
  }, [navigationRequest, getNavigationTop, startProgrammaticScroll]);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }

    const active = scroller.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!active || scroller.scrollWidth <= scroller.clientWidth + 1) {
      return;
    }

    const scrollerRect = scroller.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    let delta = 0;

    if (activeRect.left < scrollerRect.left + CHIP_EDGE) {
      delta = activeRect.left - scrollerRect.left - CHIP_EDGE;
    } else if (activeRect.right > scrollerRect.right - CHIP_EDGE) {
      delta = activeRect.right - scrollerRect.right + CHIP_EDGE;
    }

    if (delta !== 0) {
      scroller.scrollBy({
        left: delta,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  }, [activeCategory]);

  function handleCategoryClick(category: CategoryId) {
    onCategoryChange(category);

    const top = getNavigationTop(category);
    if (top !== null) {
      startProgrammaticScroll(top);
    }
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
            ref={scrollerRef}
            className={styles.filters}
            role="group"
            aria-label="Разделы меню"
          >
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`${styles.chip} ${
                  activeCategory === category.id ? styles.chipActive : ''
                }`}
                onClick={() => handleCategoryClick(category.id)}
                aria-pressed={activeCategory === category.id}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.groups}>
          {GROUPS.map((group) => (
            <section
              key={group.id}
              className={styles.group}
              data-group={group.id}
              aria-labelledby={`catalog-${group.id}-title`}
            >
              <div className={styles.groupHead}>
                <h3 className={styles.groupTitle} id={`catalog-${group.id}-title`}>
                  {group.label}
                </h3>
                <span className={styles.groupCount}>{positionsLabel(group.items.length)}</span>
              </div>
              <div className={styles.groupGrid}>
                {group.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
