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
  fulfillment: Fulfillment;
  comment: string;
  consent: boolean;
}

type FieldName = 'name' | 'contact' | 'date' | 'consent';
type FieldErrors = Partial<Record<FieldName, string>>;
type TextFieldName = 'name' | 'contact' | 'date' | 'comment';

const FIELD_ORDER: FieldName[] = ['name', 'contact', 'date', 'consent'];

const INITIAL_VALUES: FormValues = {
  name: '',
  contact: '',
  date: '',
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

function localTodayIso(): string {
  const today = new Date();
  return `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;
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

function validate(values: FormValues, today: string): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Укажите, как к вам обращаться.';
  }

  if (!values.contact.trim()) {
    errors.contact = 'Оставьте телефон, Telegram или Instagram.';
  }

  if (!values.date) {
    errors.date = 'Выберите дату получения.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || values.date < today) {
    errors.date = 'Дата получения не может быть раньше сегодняшней.';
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
  const consentRef = useRef<HTMLInputElement>(null);
  const websiteRef = useRef<HTMLInputElement>(null);

  const inputRefs = {
    name: nameRef,
    contact: contactRef,
    date: dateRef,
    consent: consentRef,
  };

  const today = localTodayIso();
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

    const nextErrors = validate(values, today);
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
            placeholder="Как к вам обращаться"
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
            placeholder="Телефон, Telegram или Instagram"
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

        <div className={`${styles.field} ${errors.date ? styles.fieldInvalid : ''}`}>
          <div className={styles.fieldTop}>
            <label htmlFor="order-date" className={styles.fieldLabel}>
              Дата получения
            </label>
            <span className={styles.fieldHint}>Время согласуем</span>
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
