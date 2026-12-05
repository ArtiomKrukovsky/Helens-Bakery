import styles from './Story.module.css';

export function Story() {
  return (
    <section className="section" id="story">
      <div className={`wrap ${styles.grid}`}>
        <div>
          <p className="eyebrow">Обо мне</p>
          <h2 className={styles.title}>
            Пеку вручную,
            <br />
            на заказ.
          </h2>
          <p className={styles.sign}>— Алёна</p>
        </div>

        <div>
          <p className={styles.text}>
            Меня зовут Алёна, я кондитер. Helen's Bakery — просто название, за ним стою я: пеку
            торты, пирожные и тарталетки на заказ.
          </p>
          <p className={styles.text}>
            Готовлю после вашего заказа, а не впрок: без полуфабрикатов, консервантов и заморозки.
            Домашние десерты ручной работы — к дню рождения, семейному ужину или просто так.
          </p>
          <p className={styles.text}>
            Торты считаю по весу: цена за килограмм, а вес подбираем вместе — от 1 кг под ваш повод.
            Пирожные и тарталетки — поштучно.
          </p>
        </div>
      </div>
    </section>
  );
}
