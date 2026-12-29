import { Fragment, useEffect, useRef, useState } from 'react';
import { useCart, type OptionSelection } from '../../context/cartContext';
import { useToast } from '../../context/toastContext';
import { categoryLabel } from '../../data/products';
import { formatPrice, weightCaptionParts } from '../../lib/format';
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
  const chooseLabel = product.pricing === 'perKg' ? 'Выбрать вес' : 'Выбрать количество';

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function flashAdded() {
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1200);
  }

  function handleAdd() {
    setConfiguring(true);
  }

  function handleConfigured(selection: OptionSelection, quantity: number) {
    add(product.id, selection, quantity);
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
            <small>
              {weightCaptionParts(product).map((part, index) => (
                <Fragment key={part}>
                  {index > 0 && ' · '}
                  <span className={styles.nowrap}>{part}</span>
                </Fragment>
              ))}
            </small>
          </div>

          <button
            ref={addButtonRef}
            type="button"
            className={`${styles.addButton} ${added ? styles.added : ''}`}
            onClick={handleAdd}
            aria-label={
              added ? `«${product.name}» в корзине` : `${chooseLabel} «${product.name}»`
            }
          >
            <span>{added ? 'Добавлено' : 'Выбрать…'}</span>
            {added ? <CheckIcon /> : <ChevronIcon />}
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

function ChevronIcon() {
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
      <path d="m9 6 6 6-6 6" />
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
