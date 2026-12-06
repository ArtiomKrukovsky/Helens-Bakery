import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { getFilling } from '../../data/fillings';
import { formatPrice } from '../../lib/format';
import type { FillingId, Product } from '../../types';
import { CakeCardArt } from '../art/CakeArt';
import styles from './CakeConfigurator.module.css';

interface CakeConfiguratorProps {
  product: Product;
  onClose: () => void;
  onConfirm: (fillingId: FillingId) => void;
  returnFocusTo?: RefObject<HTMLElement | null>;
}

export function CakeConfigurator({
  product,
  onClose,
  onConfirm,
  returnFocusTo,
}: CakeConfiguratorProps) {
  const [selected, setSelected] = useState<FillingId | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const previousOverflow = useRef('');
  const fillingIds = product.fillingIds ?? [];
  const selectedFilling = selected ? getFilling(selected) : undefined;

  useEffect(() => {
    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const returnFocusElement = returnFocusTo?.current ?? null;
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const firstOption = dialogRef.current?.querySelector<HTMLInputElement>('input[type="radio"]');
    (firstOption ?? closeRef.current)?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled])',
      );

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow.current;

      if (returnFocusElement) {
        returnFocusElement.focus();
      } else {
        previousFocus.current?.focus();
      }
    };
  }, [onClose, returnFocusTo]);

  function handleConfirm() {
    if (selected) {
      onConfirm(selected);
    }
  }

  return createPortal(
    <div className={styles.root}>
      <div className={styles.overlay} onClick={onClose} aria-hidden="true" />

      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="configurator-title"
      >
        <button
          ref={closeRef}
          type="button"
          className={styles.iconButton}
          onClick={onClose}
          aria-label="Закрыть настройку торта"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <div className={styles.layout}>
          <div className={styles.preview}>
            <CakeCardArt
              palette={product.palette}
              topping={product.topping}
              fillingId={selected ?? undefined}
            />
            <p className={styles.previewLabel} aria-live="polite">
              {selectedFilling ? selectedFilling.label : 'Выберите начинку'}
            </p>
          </div>

          <div className={styles.panel}>
            <p className={styles.eyebrow}>Настройте торт</p>
            <h2 id="configurator-title" className={styles.title}>
              {product.name}
            </h2>
            <p className={styles.price}>
              {formatPrice(product.price)}/кг · вес от 1 кг
            </p>

            <fieldset className={styles.fieldset}>
              <legend className={styles.legend}>Начинка</legend>

              <div className={styles.options}>
                {fillingIds.map((fillingId) => {
                  const filling = getFilling(fillingId);

                  if (!filling) {
                    return null;
                  }

                  return (
                    <label
                      key={fillingId}
                      className={`${styles.option} ${
                        selected === fillingId ? styles.optionActive : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="filling"
                        value={fillingId}
                        checked={selected === fillingId}
                        onChange={() => setSelected(fillingId)}
                      />
                      <span>{filling.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className={styles.foot}>
              <button
                type="button"
                className="btn btnPrimary btnBlock"
                onClick={handleConfirm}
                disabled={!selected}
              >
                Добавить в корзину
              </button>
              <button type="button" className={styles.cancel} onClick={onClose}>
                Отмена
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
