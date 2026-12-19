import { useEffect, useRef, useState } from 'react';
import { useCart, type OptionSelection } from '../../context/cartContext';
import { useToast } from '../../context/toastContext';
import { categoryLabel } from '../../data/products';
import { formatPrice, formatWeightCaption } from '../../lib/format';
import type { Product } from '../../types';
import { CakeCardArt } from '../art/CakeArt';
import { CakeConfigurator } from '../CakeConfigurator/CakeConfigurator';
import styles from './ProductCard.module.css';

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const notify = useToast();
  const [added, setAdded] = useState(false);
  const [configuring, setConfiguring] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hasOptions = Boolean(product.optionGroups?.length);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function flashAdded() {
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1200);
  }

  function handleAdd() {
    if (hasOptions) {
      setConfiguring(true);
      return;
    }

    add(product.id);
    notify(`«${product.name}» в корзине`);
    flashAdded();
  }

  function handleConfigured(selection: OptionSelection) {
    add(product.id, selection);
    notify(`«${product.name}» в корзине`);
    flashAdded();
    setConfiguring(false);
  }

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {product.pricing === 'perPiece' && product.minQuantity > 1 && (
          <span className={styles.badge}>от {product.minQuantity} шт.</span>
        )}

        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
        ) : (
          <CakeCardArt palette={product.palette} topping={product.topping} />
        )}
      </div>

      <div className={styles.body}>
        <p className={styles.category}>{categoryLabel(product.category)}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.description}>{product.description}</p>
        {product.note && <p className={styles.note}>{product.note}</p>}

        <div className={styles.footer}>
          <div className={styles.price}>
            {product.pricing === 'perKg'
              ? `${formatPrice(product.price)}/кг`
              : formatPrice(product.price)}
            <small>{formatWeightCaption(product)}</small>
          </div>

          <button
            ref={addButtonRef}
            type="button"
            className={`${styles.addButton} ${added ? styles.added : ''}`}
            onClick={handleAdd}
            aria-label={
              added ? `«${product.name}» в корзине` : `Добавить «${product.name}» в корзину`
            }
          >
            {added ? <CheckIcon /> : <PlusIcon />}
            <span>{added ? 'Добавлено' : 'В корзину'}</span>
          </button>
        </div>
      </div>

      {configuring && (
        <CakeConfigurator
          product={product}
          onClose={() => setConfiguring(false)}
          onConfirm={handleConfigured}
          returnFocusTo={addButtonRef}
        />
      )}
    </article>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}
