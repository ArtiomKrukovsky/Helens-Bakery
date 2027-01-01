import { MapPinIcon, PackageIcon, ScooterIcon, StoreIcon, TruckIcon } from './DeliveryIcons';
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
              Два варианта: забрать самому или получить курьером. Выберете способ при оформлении
              заказа.
            </p>
          </div>
        </div>

        <div className={styles.grid}>
          <article className={styles.card}>
            <div className={styles.head}>
              <span className={styles.iconCircle}>
                <StoreIcon />
              </span>
              <div>
                <p className={styles.kicker}>Вариант 01</p>
                <h3 className={styles.title}>Самовывоз</h3>
              </div>
            </div>

            <p className={styles.text}>Забираете заказ сами. Время согласуем заранее.</p>

            <ul className={styles.rows}>
              <li className={styles.row}>
                <span className={styles.rowIcon}>
                  <MapPinIcon />
                </span>
                <span>
                  <strong>Гродно, р-н Фолюш</strong>
                  <small>точный адрес — при подтверждении</small>
                </span>
              </li>
            </ul>
          </article>

          <article className={styles.card}>
            <div className={styles.head}>
              <span className={styles.iconCircle}>
                <TruckIcon />
              </span>
              <div>
                <p className={styles.kicker}>Вариант 02</p>
                <h3 className={styles.title}>Доставка</h3>
              </div>
            </div>

            <p className={styles.text}>
              Доставка по городу: курьером или лично. Стоимость и время зависят от адреса.
            </p>

            <ul className={styles.rows}>
              <li className={styles.row}>
                <span className={styles.rowIcon}>
                  <PackageIcon />
                </span>
                <span>
                  <strong>Яндекс Доставка</strong>
                  <small>заказываете сами, везёт курьер</small>
                </span>
              </li>
              <li className={styles.row}>
                <span className={styles.rowIcon}>
                  <ScooterIcon />
                </span>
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
