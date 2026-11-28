import { INSTAGRAM_URL } from '../../config';
import styles from './HowToOrder.module.css';

const STEPS = [
  {
    title: 'Выберите десерт',
    text: 'Добавьте десерт в корзину — она запомнит ваш выбор.',
  },
  {
    title: 'Напишите в Instagram',
    text: 'Отправьте заказ в директ или скопируйте его из корзины.',
  },
  {
    title: 'Испеку к дате',
    text: 'Подтвержу заказ и испеку к нужному дню. Заберёте сами или привезу — как удобнее.',
  },
];

export function HowToOrder() {
  return (
    <section className="section sectionAlt" id="order">
      <div className="wrap">
        <div className="sectionHead">
          <div>
            <p className="eyebrow">Как заказать</p>
            <h2 className="sectionTitle">Всё просто</h2>
            <p className="sectionLead">
              Сайт — это витрина. Заказы принимаю в Instagram: подтвержу дату, состав и доставку.
            </p>
          </div>
        </div>

        <ol className={styles.steps}>
          {STEPS.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>

        <div className={styles.cta}>
          <a
            className="btn btnPrimary"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer noopener"
          >
            Написать в Instagram
          </a>
          <span className={styles.note}>Обычно отвечаю в течение дня</span>
        </div>
      </div>
    </section>
  );
}
