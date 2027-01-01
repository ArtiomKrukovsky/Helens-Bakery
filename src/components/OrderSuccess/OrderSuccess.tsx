import { formatOrderDate, formatPrice, formatQuantity } from '../../lib/format';
import type { OrderSnapshot } from '../../types';
import styles from './OrderSuccess.module.css';

interface OrderSuccessProps {
  snapshot: OrderSnapshot;
}

export function OrderSuccess({ snapshot }: OrderSuccessProps) {
  return (
    <div className={styles.successWrap}>
      <div className={styles.successHead}>
        <div className={styles.checkmark} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 id="order-success-title" className={styles.successTitle} tabIndex={-1}>
          Спасибо!
        </h3>
        <p className={styles.successText}>
          Заказ отправлен. Свяжусь с вами в течение дня, чтобы подтвердить дату, состав и способ
          получения.
        </p>
        <p className={styles.orderMeta}>
          Заказ № <span>{snapshot.orderId}</span> · <span>{formatOrderDate(snapshot.createdAt)}</span>
        </p>
      </div>

      <div className={styles.successCard}>
        <h4>Состав заказа</h4>
        <ul className={styles.orderList}>
          {snapshot.items.map((item) => (
            <li key={item.key} className={styles.orderItem}>
              <div className={styles.orderItemTop}>
                <span className={styles.orderItemName}>
                  {item.name} · {formatQuantity(item.quantity, item.pricing)}
                </span>
                <span className={styles.orderItemPrice}>{formatPrice(item.lineTotal)}</span>
              </div>
              {item.options.length > 0 && (
                <div className={styles.orderItemOpts}>
                  {item.options.map((option, index) => (
                    <span key={`${option.groupLabel}-${index}`} className={styles.chip}>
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
          <strong>{formatPrice(snapshot.total)}</strong>
        </div>
      </div>

      <p className={styles.successNext}>
        Оплата — после подтверждения. Если захотите что-то добавить — напишите мне в Instagram.
      </p>
    </div>
  );
}
