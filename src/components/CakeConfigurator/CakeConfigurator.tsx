import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { getOption } from '../../data/options';
import { formatDialogPrice } from '../../lib/format';
import type { OptionGroup, Product } from '../../types';
import type { OptionSelection } from '../../context/cartContext';
import { CakeCardArt } from '../art/CakeArt';
import styles from './CakeConfigurator.module.css';

interface CakeConfiguratorProps {
  product: Product;
  onClose: () => void;
  onConfirm: (selection: OptionSelection) => void;
  returnFocusTo?: RefObject<HTMLElement | null>;
}

function initialSelection(product: Product): OptionSelection {
  const selection: OptionSelection = {};

  for (const group of product.optionGroups ?? []) {
    if (group.defaultOptionId) {
      selection[group.id] = group.defaultOptionId;
    }
  }

  return selection;
}

export function CakeConfigurator({
  product,
  onClose,
  onConfirm,
  returnFocusTo,
}: CakeConfiguratorProps) {
  const groups = product.optionGroups ?? [];
  const [selection, setSelection] = useState<OptionSelection>(() => initialSelection(product));
  const [openAdvanced, setOpenAdvanced] = useState<Record<string, boolean>>({});
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const previousOverflow = useRef('');

  const requiredChosen = groups.every((group) => {
    if (group.optional) {
      return true;
    }

    const chosen = selection[group.id];
    return Boolean(chosen && group.optionIds.includes(chosen));
  });

  const chosenLabels = groups
    .map((group) => {
      const chosen = selection[group.id];

      if (chosen) {
        return getOption(chosen)?.label;
      }

      return group.optional ? 'Без начинки' : undefined;
    })
    .filter((label): label is string => Boolean(label));

  const previewLabel = requiredChosen ? chosenLabels.join(' · ') : 'Выберите вариант';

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

  function choose(groupId: string, optionId: string | undefined) {
    setSelection((current) => {
      const next = { ...current };

      if (optionId === undefined) {
        delete next[groupId];
      } else {
        next[groupId] = optionId;
      }

      return next;
    });
  }

  function toggleAdvanced(groupId: string) {
    setOpenAdvanced((current) => ({ ...current, [groupId]: !current[groupId] }));
  }

  function handleConfirm() {
    if (requiredChosen) {
      onConfirm(selection);
    }
  }

  function renderGroup(group: OptionGroup) {
    const chosen = selection[group.id];

    return (
      <fieldset key={group.id} className={styles.fieldset}>
        <legend className={styles.legend}>{group.label}</legend>

        <div className={styles.options}>
          {group.optional && (
            <label
              className={`${styles.option} ${chosen === undefined ? styles.optionActive : ''}`}
            >
              <input
                type="radio"
                name={`group-${group.id}`}
                value=""
                checked={chosen === undefined}
                onChange={() => choose(group.id, undefined)}
              />
              <span>Без начинки</span>
            </label>
          )}

          {group.optionIds.map((optionId) => {
            const option = getOption(optionId);

            if (!option) {
              return null;
            }

            return (
              <label
                key={optionId}
                className={`${styles.option} ${chosen === optionId ? styles.optionActive : ''}`}
              >
                <input
                  type="radio"
                  name={`group-${group.id}`}
                  value={optionId}
                  checked={chosen === optionId}
                  onChange={() => choose(group.id, optionId)}
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    );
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
          aria-label="Закрыть настройку"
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
            {product.image ? (
              <img
                className={styles.previewImage}
                src={product.image}
                alt={product.name}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <CakeCardArt
                palette={product.palette}
                topping={product.topping}
                selectedOptionIds={Object.values(selection)}
              />
            )}
            <p className={styles.previewLabel} aria-live="polite">
              {previewLabel}
            </p>
          </div>

          <div className={styles.panel}>
            <p className={styles.eyebrow}>Настройте десерт</p>
            <h2 id="configurator-title" className={styles.title}>
              {product.name}
            </h2>
            <p className={styles.price}>{formatDialogPrice(product)}</p>

            {groups.map((group) => {
              if (!group.advanced) {
                return renderGroup(group);
              }

              const isOpen = Boolean(openAdvanced[group.id]);
              const chosenLabel = selection[group.id]
                ? getOption(selection[group.id])?.label
                : undefined;

              return (
                <div key={group.id} className={styles.advanced}>
                  <button
                    type="button"
                    className={styles.advancedToggle}
                    aria-expanded={isOpen}
                    aria-controls={`advanced-${group.id}`}
                    onClick={() => toggleAdvanced(group.id)}
                  >
                    <span>Дополнительно</span>
                    <span className={styles.advancedSummary}>
                      {group.label}
                      {chosenLabel ? `: ${chosenLabel}` : ''}
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d={isOpen ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} />
                    </svg>
                  </button>

                  {isOpen && <div id={`advanced-${group.id}`}>{renderGroup(group)}</div>}
                </div>
              );
            })}

            <div className={styles.foot}>
              <button
                type="button"
                className="btn btnPrimary btnBlock"
                onClick={handleConfirm}
                disabled={!requiredChosen}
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
