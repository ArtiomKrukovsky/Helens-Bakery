import styles from './Delivery.module.css';

export function Delivery() {
  return (
    <section className="section" id="delivery">
      <div className="wrap">
        <div className="sectionHead">
          <div>
            <p className="eyebrow">Доставка</p>
            <h2 className="sectionTitle">Как получить заказ</h2>
            <p className="sectionLead">
              Два варианта: забрать самому или получить курьером. Детали — в Instagram.
            </p>
          </div>
        </div>

        <div className={styles.grid}>
          <article className={styles.card}>
            <span className={`${styles.icon} ${styles.iconPickup}`} aria-hidden="true" />
            <p className={styles.kicker}>Вариант 01</p>
            <h3 className={styles.title}>Самовывоз</h3>
            <p className={styles.text}>
              Забираете заказ сами. Адрес и удобное время напишу в переписке.
            </p>
            <p className={styles.note}>Без стоимости доставки</p>
          </article>

          <article className={styles.card}>
            <span className={`${styles.icon} ${styles.iconCourier}`} aria-hidden="true" />
            <p className={styles.kicker}>Вариант 02</p>
            <h3 className={styles.title}>Доставка</h3>
            <p className={styles.text}>
              Доставка по городу: курьером или лично. Стоимость и время зависят от адреса.
            </p>

            <ul className={styles.methods}>
              <li className={styles.method}>
                <span
                  className={`${styles.methodIcon} ${styles.iconTaxi}`}
                  aria-hidden="true"
                />
                <span>
                  <strong>Яндекс Доставка</strong>
                  <small>курьер по адресу</small>
                </span>
              </li>
              <li className={styles.method}>
                <span
                  className={`${styles.methodIcon} ${styles.iconScooter}`}
                  aria-hidden="true"
                />
                <span>
                  <strong>Персональная доставка</strong>
                  <small>по договорённости</small>
                </span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
