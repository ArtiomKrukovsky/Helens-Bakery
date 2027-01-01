import { useCallback, useEffect, useRef, useState } from 'react';
import { INSTAGRAM_URL } from '../../config';
import { useCart, type CartLine } from '../../context/cartContext';
import { useToast } from '../../context/toastContext';
import { formatPrice, formatQuantity } from '../../lib/format';
import { buildOrderMessage } from '../../lib/orderMessage';
import { submitOrder, type OrderPayload, type OrderResponse } from '../../lib/orderApi';
import type { OrderSnapshot } from '../../types';
import { CakeCardArt } from '../art/CakeArt';
import { OrderForm } from '../OrderForm/OrderForm';
import { OrderSuccess } from '../OrderSuccess/OrderSuccess';
import styles from './CartDrawer.module.css';

type DrawerStep = 'cart' | 'form' | 'success';

const STEP_TITLES: Record<DrawerStep, string> = {
  cart: 'Корзина',
  form: 'Оформление',
  success: 'Заказ отправлен',
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex >= 0 && element.getClientRects().length > 0,
  );
}

function buildSnapshot(
  response: OrderResponse,
  lines: CartLine[],
  total: number,
): OrderSnapshot {
  return {
    orderId: response.orderId,
    createdAt: response.createdAt,
    items: lines.map((line) => ({
      key: line.key,
      name: line.product.name,
      pricing: line.product.pricing,
      quantity: line.quantity,
      lineTotal: line.product.price * line.quantity,
      options: line.options.map((option) => ({
        groupLabel: option.groupLabel,
        optionLabel: option.optionLabel,
      })),
    })),
    total,
  };
}

export function CartDrawer() {
  const { lines, subtotal, isOpen, close, increment, decrement, remove, clear } = useCart();
  const notify = useToast();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const previousOverflow = useRef('');
  const previousStep = useRef<DrawerStep>('cart');
  const isOpenRef = useRef(false);
  const submittingRef = useRef(false);
  const [step, setStep] = useState<DrawerStep>('cart');
  const [snapshot, setSnapshot] = useState<OrderSnapshot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const handleClose = useCallback(() => {
    isOpenRef.current = false;
    setStep('cart');
    setSnapshot(null);
    setSubmitFailed(false);
    setFormKey((key) => key + 1);
    close();
  }, [close]);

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
        handleClose();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) {
        return;
      }

      const focusable = getFocusable(panelRef.current);

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panelRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panelRef.current.contains(active)) {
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
  }, [isOpen, handleClose]);

  useEffect(() => {
    if (!isOpen) {
      previousStep.current = 'cart';
      return;
    }

    const previous = previousStep.current;

    if (previous === step) {
      return;
    }

    previousStep.current = step;
    const panel = panelRef.current;

    if (!panel) {
      return;
    }

    if (step === 'form') {
      panel.querySelector<HTMLInputElement>('#order-name')?.focus();
    } else if (step === 'success') {
      panel.querySelector<HTMLElement>('#order-success-title')?.focus();
    } else if (previous === 'form') {
      panel.querySelector<HTMLButtonElement>('#cart-checkout')?.focus();
    }
  }, [isOpen, step]);

  useEffect(() => {
    if (isOpen && step === 'cart' && lines.length === 0) {
      closeRef.current?.focus();
    }
  }, [isOpen, step, lines.length]);

  const handleOrderSubmit = useCallback(
    async (payload: OrderPayload) => {
      if (submittingRef.current) {
        return;
      }

      submittingRef.current = true;
      setIsSubmitting(true);
      setSubmitFailed(false);

      try {
        const response = await submitOrder(payload);
        const nextSnapshot = buildSnapshot(response, lines, subtotal);
        clear();

        if (isOpenRef.current) {
          setSnapshot(nextSnapshot);
          setStep('success');
          setFormKey((key) => key + 1);
        }
      } catch {
        if (isOpenRef.current) {
          setSubmitFailed(true);
        }
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [clear, lines, subtotal],
  );

  async function handleCopyOrder() {
    const order = buildOrderMessage(lines, subtotal);

    try {
      await navigator.clipboard.writeText(order);
      notify('Заказ скопирован — вставьте его в Instagram');
    } catch {
      notify('Не удалось скопировать заказ');
    }
  }

  function goToForm() {
    setSubmitFailed(false);
    setStep('form');
  }

  function backToCart() {
    setSubmitFailed(false);
    setStep('cart');
  }

  function browseCakes() {
    handleClose();
    document.getElementById('cakes')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
        onClick={handleClose}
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
          {step === 'form' && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={backToCart}
              aria-label="Вернуться в корзину"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}

          <h2 id="cart-title">{STEP_TITLES[step]}</h2>

          <button
            ref={closeRef}
            type="button"
            className={styles.iconButton}
            onClick={handleClose}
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
          <section className={styles.step} hidden={step !== 'cart'} aria-label="Корзина">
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
              <div className={styles.cartLines}>
                {lines.map((line) => {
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

                      <div className={styles.lineInfo}>
                        <p className={styles.name}>{line.product.name}</p>
                        {line.options.length > 0 && (
                          <ul className={styles.optionsList}>
                            {line.options.map((option) => (
                              <li key={option.groupId} className={styles.chip}>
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
                })}
              </div>
            )}
          </section>

          <section className={styles.step} hidden={step !== 'form'} aria-label="Оформление заказа">
            <OrderForm
              key={formKey}
              lines={lines}
              subtotal={subtotal}
              onSubmit={handleOrderSubmit}
            />
          </section>

          <section className={styles.step} hidden={step !== 'success'} aria-label="Заказ отправлен">
            {snapshot && <OrderSuccess snapshot={snapshot} />}
          </section>
        </div>

        {step === 'cart' && lines.length > 0 && (
          <div className={styles.foot}>
            <div className={styles.subtotal}>
              <span>Итого</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <button
              type="button"
              id="cart-checkout"
              className="btn btnPrimary btnBlock"
              onClick={goToForm}
            >
              Оформить заказ
            </button>

            <a
              className={`btn btnGhost btnBlock ${styles.footGap}`}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              Написать в Instagram
            </a>

            <div className={styles.footMinor}>
              <button type="button" className={styles.quietInline} onClick={handleCopyOrder}>
                Скопировать заказ
              </button>
              <span className={styles.footDot} aria-hidden="true">
                ·
              </span>
              <button type="button" className={styles.quietInline} onClick={handleClose}>
                Продолжить покупки
              </button>
            </div>

            <p className={styles.footHint}>Оплата и доставка — после подтверждения.</p>
          </div>
        )}

        {step === 'form' && (
          <div className={styles.foot}>
            <div className={styles.footTotal}>
              <span>Итого</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <button
              type="submit"
              form="order-form"
              className="btn btnPrimary btnBlock"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Отправляю…' : 'Отправить заказ'}
            </button>

            {submitFailed && (
              <div className={styles.submitError} role="alert">
                <p>Не удалось отправить заказ. Скопируйте заказ и напишите мне в Instagram.</p>
                <div className={styles.errorActions}>
                  <button
                    type="button"
                    className={styles.errorAction}
                    onClick={handleCopyOrder}
                  >
                    Скопировать заказ
                  </button>
                  <a
                    className={styles.errorAction}
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Написать в Instagram
                  </a>
                </div>
              </div>
            )}

            {!submitFailed && (
              <p className={styles.footHint}>
                Заказ не оплачивается на сайте — я свяжусь, чтобы подтвердить детали.
              </p>
            )}
          </div>
        )}

        {step === 'success' && snapshot && (
          <div className={styles.foot}>
            <button type="button" className="btn btnPrimary btnBlock" onClick={handleClose}>
              Вернуться на витрину
            </button>
            <a
              className={`btn btnGhost btnBlock ${styles.footGap}`}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              Написать в Instagram
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
