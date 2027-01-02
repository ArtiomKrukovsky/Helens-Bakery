import { INSTAGRAM_URL } from '../../config';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero} id="top">
      <div className={`wrap ${styles.grid}`}>
        <div>
          <p className="eyebrow">Десерты на заказ</p>
          <h1 className={styles.title}>
            Сладкому подарку <em>повод не нужен.</em>
          </h1>
          <p className={styles.lead}>
            Торты, пирожные, трайфлы, капкейки, бомбоньерки, кейкпопсы и эскимо ручной
            работы. Пеку на заказ в Гродно — к празднику или просто так.
          </p>
          <div className={styles.actions}>
            <a className="btn btnPrimary" href="#cakes">
              Выбрать десерт
            </a>
            <a
              className="linkArrow"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              Мой Instagram <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className={styles.media}>
          <img
            src="/images/products/cheesecake.jpg"
            alt="Кусок чизкейка с малиной и ежевикой"
            width={665}
            height={665}
          />
        </div>
      </div>
    </section>
  );
}
