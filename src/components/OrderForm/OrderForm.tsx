import { useRef, useState, type FormEvent } from 'react';
import type { CartLine } from '../../context/cartContext';
import { formatPrice, formatQuantity } from '../../lib/format';
import type { Fulfillment, OrderPayload } from '../../lib/orderApi';
import styles from './OrderForm.module.css';

interface OrderFormProps {
  lines: CartLine[];
  subtotal: number;
  onSubmit: (payload: OrderPayload) => void;
}

interface FormValues {
  name: string;
  contact: string;
  date: string;
  time: string;
  fulfillment: Fulfillment;
  comment: string;
  consent: boolean;
}

type FieldName = 'name' | 'contact' | 'date' | 'time' | 'consent';
type FieldErrors = Partial<Record<FieldName, string>>;
type TextFieldName = 'name' | 'contact' | 'date' | 'time' | 'comment';

const FIELD_ORDER: FieldName[] = ['name', 'contact', 'date', 'time', 'consent'];

const BY_PHONE_PATTERN = /^(?:\+?375|80)(?:17|25|29|33|44)\d{7}$/;
const PHONE_LIKE_PATTERN = /^[+\d][\d\s()-]*$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MINSK_OFFSET_MS = 3 * 60 * 60 * 1000;

const INITIAL_VALUES: FormValues = {
  name: '',
  contact: '',
  date: '',
  time: '',
  fulfillment: 'pickup',
  comment: '',
  consent: false,
};

const FIELD_LIMITS = {
  name: 100,
  contact: 100,
  comment: 1000,
} as const;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Europe/Minsk is a fixed UTC+3 all year round. */
function minskTodayIso(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + MINSK_OFFSET_MS);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

function minskDateTimeToTimestamp(date: string, time: string): number {
  const [year, month, day] = date.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return Date.UTC(year, month - 1, day, hours, minutes) - MINSK_OFFSET_MS;
}

function normalizePhone(value: string): string {
  return value.replace(/[\s()-]/g, '');
}

function looksLikePhone(value: string): boolean {
  return PHONE_LIKE_PATTERN.test(value);
}

function pluralPositions(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} позиция`;
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} позиции`;
  }

  return `${count} позиций`;
}

function validate(values: FormValues, now: Date): FieldErrors {
  const errors: FieldErrors = {};
  const contact = values.contact.trim();
  const today = minskTodayIso(now);
  const nowMs = now.getTime();

  if (!values.name.trim()) {
    errors.name = 'Укажите ваше имя.';
  }

  if (!contact) {
    errors.contact = 'Оставьте телефон, Telegram или Instagram.';
  } else if (looksLikePhone(contact) && !BY_PHONE_PATTERN.test(normalizePhone(contact))) {
    errors.contact = 'Поддерживаются только белорусские номера: +375 (29) XXX-XX-XX.';
  }

  if (!values.date) {
    errors.date = 'Выберите дату получения.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || values.date < today) {
    errors.date = 'Дата получения не может быть раньше сегодняшней.';
  }

  if (!TIME_PATTERN.test(values.time)) {
    errors.time = 'Выберите время получения.';
  } else if (
    /^\d{4}-\d{2}-\d{2}$/.test(values.date) &&
    values.date >= today &&
    minskDateTimeToTimestamp(values.date, values.time) < nowMs
  ) {
    errors.time = 'Время получения не может быть раньше текущего.';
  }

  if (!values.consent) {
    errors.consent = 'Нужно ваше согласие на обработку данных.';
  }

  return errors;
}

export function OrderForm({ lines, subtotal, onSubmit }: OrderFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const websiteRef = useRef<HTMLInputElement>(null);

  const inputRefs = {
    name: nameRef,
    contact: contactRef,
    date: dateRef,
    time: timeRef,
    consent: consentRef,
  };

  const today = minskTodayIso();
  const isDelivery = values.fulfillment === 'delivery';

  function clearError(field: FieldName) {
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function updateText(field: TextFieldName, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));

    if (field !== 'comment') {
      clearError(field);
    }
  }

  function updateFulfillment(fulfillment: Fulfillment) {
    setValues((previous) => ({ ...previous, fulfillment }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(values, new Date());
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);

    if (firstInvalid) {
      inputRefs[firstInvalid].current?.focus();
      return;
    }

    const comment = values.comment.trim();
    const payload: OrderPayload = {
      customer: {
        name: values.name.trim(),
        contact: values.contact.trim(),
      },
      receiptDate: values.date,
      receiptTime: values.time,
      fulfillment: values.fulfillment,
      ...(comment ? { comment } : {}),
      items: lines.map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        pricing: line.product.pricing,
        quantity: line.quantity,
        unitPrice: line.product.price,
        options: line.options.map((option) => ({
          groupId: option.groupId,
          groupLabel: option.groupLabel,
          optionId: option.optionId,
          optionLabel: option.optionLabel,
        })),
      })),
      total: subtotal,
      website: websiteRef.current?.value ?? '',
    };

    onSubmit(payload);
  }

  return (
    <>
      <details className={styles.orderSummary}>
        <summary>
          <span className={styles.summaryMain}>
            <span className={styles.summaryTitle}>Ваш заказ</span>
            <span className={styles.summaryMeta}>
              {pluralPositions(lines.length)} · {formatPrice(subtotal)}
            </span>
          </span>
          <span className={styles.summaryChevron} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </summary>

        <div className={styles.summaryBody}>
          <ul className={styles.orderList}>
            {lines.map((line) => (
              <li key={line.key} className={styles.orderItem}>
                <div className={styles.orderItemTop}>
                  <span className={styles.orderItemName}>
                    {line.product.name} · {formatQuantity(line.quantity, line.product.pricing)}
                  </span>
                  <span className={styles.orderItemPrice}>
                    {formatPrice(line.product.price * line.quantity)}
                  </span>
                </div>
                {line.options.length > 0 && (
                  <div className={styles.orderItemOpts}>
                    {line.options.map((option) => (
                      <span key={option.groupId} className={styles.chip}>
                        {option.groupLabel}: {option.optionLabel}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className={styles.orderTotal}>
            <span>Итого</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
        </div>
      </details>

      <form id="order-form" className={styles.orderForm} onSubmit={handleSubmit} noValidate>
        <div className={`${styles.field} ${errors.name ? styles.fieldInvalid : ''}`}>
          <div className={styles.fieldTop}>
            <label htmlFor="order-name" className={styles.fieldLabel}>
              Имя
            </label>
          </div>
          <input
            ref={nameRef}
            id="order-name"
            name="name"
            type="text"
            className={styles.fieldInput}
            placeholder="Ваше имя"
            autoComplete="name"
            maxLength={FIELD_LIMITS.name}
            value={values.name}
            onChange={(event) => updateText('name', event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'order-name-error' : undefined}
          />
          <p id="order-name-error" className={styles.fieldError} role="alert">
            {errors.name}
          </p>
        </div>

        <div className={`${styles.field} ${errors.contact ? styles.fieldInvalid : ''}`}>
          <div className={styles.fieldTop}>
            <label htmlFor="order-contact" className={styles.fieldLabel}>
              Контакт для связи
            </label>
            <span className={styles.fieldHint}>Где удобнее ответить</span>
          </div>
          <input
            ref={contactRef}
            id="order-contact"
            name="contact"
            type="text"
            className={styles.fieldInput}
            placeholder="Телефон +375, Telegram или Instagram"
            autoComplete="tel"
            maxLength={FIELD_LIMITS.contact}
            value={values.contact}
            onChange={(event) => updateText('contact', event.target.value)}
            aria-invalid={errors.contact ? true : undefined}
            aria-describedby={errors.contact ? 'order-contact-error' : undefined}
          />
          <p id="order-contact-error" className={styles.fieldError} role="alert">
            {errors.contact}
          </p>
        </div>

        <div className={styles.fieldRow}>
          <div className={`${styles.field} ${errors.date ? styles.fieldInvalid : ''}`}>
            <div className={styles.fieldTop}>
              <label htmlFor="order-date" className={styles.fieldLabel}>
                Дата получения
              </label>
            </div>
            <input
              ref={dateRef}
              id="order-date"
              name="date"
              type="date"
              className={styles.fieldInput}
              min={today}
              value={values.date}
              onChange={(event) => updateText('date', event.target.value)}
              aria-invalid={errors.date ? true : undefined}
              aria-describedby={errors.date ? 'order-date-error' : undefined}
            />
            <p id="order-date-error" className={styles.fieldError} role="alert">
              {errors.date}
            </p>
          </div>

          <div className={`${styles.field} ${errors.time ? styles.fieldInvalid : ''}`}>
            <div className={styles.fieldTop}>
              <label htmlFor="order-time" className={styles.fieldLabel}>
                Время получения
              </label>
            </div>
            <input
              ref={timeRef}
              id="order-time"
              name="time"
              type="time"
              className={styles.fieldInput}
              step="900"
              value={values.time}
              onChange={(event) => updateText('time', event.target.value)}
              aria-invalid={errors.time ? true : undefined}
              aria-describedby={errors.time ? 'order-time-error' : undefined}
            />
            <p id="order-time-error" className={styles.fieldError} role="alert">
              {errors.time}
            </p>
          </div>
        </div>

        <fieldset className={styles.radiogroup}>
          <legend>Способ получения</legend>
          <div className={styles.radioCards}>
            <label className={styles.radioCard}>
              <input
                type="radio"
                name="fulfillment"
                value="pickup"
                className={styles.radioInput}
                checked={values.fulfillment === 'pickup'}
                onChange={() => updateFulfillment('pickup')}
              />
              <span className={styles.radioDot} aria-hidden="true" />
              <span className={styles.radioCardBody}>
                <strong>Самовывоз</strong>
                <small>Гродно, р-н Фолюш</small>
              </span>
            </label>

            <label className={styles.radioCard}>
              <input
                type="radio"
                name="fulfillment"
                value="delivery"
                className={styles.radioInput}
                checked={values.fulfillment === 'delivery'}
                onChange={() => updateFulfillment('delivery')}
              />
              <span className={styles.radioDot} aria-hidden="true" />
              <span className={styles.radioCardBody}>
                <strong>Доставка</strong>
                <small>Гродно, курьером или лично</small>
              </span>
            </label>
          </div>
        </fieldset>

        <p id="order-fulfillment-note" className={styles.fulfillmentNote}>
          {isDelivery
            ? 'Адрес и стоимость доставки согласуем при подтверждении заказа'
            : 'Точный адрес самовывоза сообщу при подтверждении заказа'}
        </p>

        <div className={styles.field}>
          <div className={styles.fieldTop}>
            <label htmlFor="order-comment" className={styles.fieldLabel}>
              Комментарий
            </label>
            <span className={styles.fieldHint}>Необязательно</span>
          </div>
          <textarea
            id="order-comment"
            name="comment"
            className={styles.fieldTextarea}
            placeholder="Надпись на торте, пожелания, время"
            maxLength={FIELD_LIMITS.comment}
            value={values.comment}
            onChange={(event) => updateText('comment', event.target.value)}
          />
        </div>

        <div className={`${styles.field} ${errors.consent ? styles.fieldInvalid : ''}`}>
          <div className={styles.consent}>
            <input
              ref={consentRef}
              type="checkbox"
              id="order-consent"
              name="consent"
              checked={values.consent}
              onChange={(event) => {
                const checked = event.target.checked;
                setValues((previous) => ({ ...previous, consent: checked }));
                clearError('consent');
              }}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? 'order-consent-error' : undefined}
            />
            <label htmlFor="order-consent">
              Даю согласие на обработку персональных данных{' '}
              <a
                className={styles.consentPolicy}
                href="/privacy.html"
                target="_blank"
                rel="noreferrer noopener"
                onClick={(event) => event.stopPropagation()}
              >
                Политика конфиденциальности
              </a>
            </label>
          </div>
          <p id="order-consent-error" className={styles.fieldError} role="alert">
            {errors.consent}
          </p>
        </div>

        <div className={styles.hp} aria-hidden="true">
          <label htmlFor="order-website">Не заполняйте это поле</label>
          <input
            ref={websiteRef}
            id="order-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
      </form>
    </>
  );
}
