import { useEffect, useRef } from 'react';
import { INSTAGRAM_URL } from '../../config';
import { useCart } from '../../context/cartContext';
import { useToast } from '../../context/toastContext';
import { formatPrice, formatQuantity } from '../../lib/format';
import { CakeCardArt } from '../art/CakeArt';
import styles from './CartDrawer.module.css';

export function CartDrawer() {
  const { lines, subtotal, isOpen, close, increment, decrement, remove } = useCart();
  const notify = useToast();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const previousOverflow = useRef('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) {
        return;
      }

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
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
      previousFocus.current?.focus();
    };
  }, [isOpen, close]);

  useEffect(() => {
    if (isOpen && lines.length === 0) {
      closeRef.current?.focus();
    }
  }, [isOpen, lines.length]);

  async function handleCopyOrder() {
    const order = [
      ...lines.map((line) => {
        const optionsText = line.options
          .map((option) => `${option.groupLabel}: ${option.optionLabel}`)
          .join(', ');

        return `${line.product.name}${
          optionsText ? `, ${optionsText}` : ''
        } — ${formatQuantity(line.quantity, line.product.pricing)}`;
      }),
      `Итого: ${formatPrice(subtotal)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(order);
      notify('Заказ скопирован — вставьте его в Instagram');
    } catch {
      notify('Не удалось скопировать заказ');
    }
  }

  function browseCakes() {
    close();
    document.getElementById('cakes')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        id="cart-drawer"
        className={`${styles.panel} ${isOpen ? styles.open : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className={styles.head}>
          <h2 id="cart-title">Корзина</h2>
          <button
            ref={closeRef}
            type="button"
            className={styles.iconButton}
            onClick={close}
            aria-label="Закрыть корзину"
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
        </div>

        <div className={styles.body}>
          {lines.length === 0 ? (
            <div className={styles.empty}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 8h12l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <h3>Корзина пуста</h3>
              <p>Выберите десерт на витрине — подскажу, что дальше.</p>
              <button type="button" className="btn btnGhost" onClick={browseCakes}>
                К витрине
              </button>
            </div>
          ) : (
            lines.map((line) => {
              const optionsLabel = line.options
                .map((option) => `${option.groupLabel}: ${option.optionLabel}`)
                .join(', ');
              const lineLabel = optionsLabel
                ? `${line.product.name} (${optionsLabel})`
                : line.product.name;

              return (
                <div key={line.key} className={styles.line}>
                  <div className={styles.thumb}>
                    {line.product.image ? (
                      <img src={line.product.image} alt="" loading="lazy" />
                    ) : (
                      <CakeCardArt
                        palette={line.product.palette}
                        topping={line.product.topping}
                        selectedOptionIds={line.options.map((option) => option.optionId)}
                      />
                    )}
                  </div>

                  <div>
                    <p className={styles.name}>{line.product.name}</p>
                    {line.options.length > 0 && (
                      <ul className={styles.optionsList}>
                        {line.options.map((option) => (
                          <li key={option.groupId}>
                            {option.groupLabel}: {option.optionLabel}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className={styles.each}>
                      {line.product.pricing === 'perKg'
                        ? `${formatPrice(line.product.price)} за кг`
                        : `${formatPrice(line.product.price)} за шт.`}
                    </p>
                    <div className={styles.qty}>
                      <button
                        type="button"
                        onClick={() => decrement(line.key)}
                        disabled={line.quantity <= line.product.minQuantity}
                        aria-label={`Уменьшить количество «${lineLabel}»`}
                      >
                        −
                      </button>
                      <span>{formatQuantity(line.quantity, line.product.pricing)}</span>
                      <button
                        type="button"
                        onClick={() => increment(line.key)}
                        aria-label={`Увеличить количество «${lineLabel}»`}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className={styles.right}>
                    <span className={styles.lineTotal}>
                      {formatPrice(line.product.price * line.quantity)}
                    </span>
                    <button
                      type="button"
                      className={styles.remove}
                      onClick={() => remove(line.key)}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {lines.length > 0 && (
          <div className={styles.foot}>
            <p className={styles.deliveryNote}>
              Самовывоз или доставка — детали в переписке.
            </p>

            <div className={styles.subtotal}>
              <span>Итого</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <a
              className="btn btnPrimary btnBlock"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              Написать в Instagram
            </a>

            <button type="button" className={styles.copyButton} onClick={handleCopyOrder}>
              Скопировать заказ
            </button>

            <p className={styles.hint}>Оплата и доставка — в переписке.</p>

            <button type="button" className={styles.continue} onClick={close}>
              Продолжить покупки
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
