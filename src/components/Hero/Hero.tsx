import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero} id="top">
      <div className={`wrap ${styles.grid}`}>
        <div>
          <p className="eyebrow">Десерты на заказ</p>
          <h1 className={styles.title}>
            Десерты, достойные <em>праздника</em>.
          </h1>
          <p className={styles.lead}>
            Пеку вручную на заказ: сливочное масло, сезонные фрукты и немного терпения. Выберите
            десерт — испеку его к вашему столу.
          </p>
          <div className={styles.actions}>
            <a className="btn btnPrimary" href="#cakes">
              Выбрать десерт
            </a>
            <a className="linkArrow" href="#story">
              Моя история <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className={styles.meta}>
            <span>Под заказ</span>
            <span>Ручная работа</span>
            <span>Доставка по городу</span>
          </div>
        </div>

        <div className={styles.media}>
          <img
            src="/images/products/cheesecake.jpg"
            alt="Кусок чизкейка с малиной и ежевикой"
            width={665}
            height={665}
          />
          <div className={styles.badge}>
            <CakeIcon />
            <div>
              <strong>Ручная работа</strong>
              <span>Каждый десерт — под заказ</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CakeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v3M5 21h14M6 21v-6a6 6 0 0 1 12 0v6" />
      <path d="M6 15h12M9.5 9.5c0-1.5 2.5-3 2.5-3s2.5 1.5 2.5 3" />
    </svg>
  );
}
