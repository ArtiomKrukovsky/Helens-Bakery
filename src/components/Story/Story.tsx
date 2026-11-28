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
          <p className={styles.sign}>— Елена</p>
        </div>

        <div>
          <p className={styles.text}>
            Меня зовут Елена, я кондитер. Helen's Bakery — просто название, за ним стою я: пеку
            торты, пирожные и тарталетки на заказ.
          </p>
          <p className={styles.text}>
            Готовлю после вашего заказа, а не впрок: без полуфабрикатов, консервантов и заморозки.
            Домашние десерты ручной работы — к дню рождения, семейному ужину или просто так.
          </p>
          <p className={styles.text}>
            Вес торта подбираю под ваш повод — от маленького на двоих до большого на праздник.
            Цену назову, когда определимся с весом и составом.
          </p>

          <ul className={styles.stats}>
            <li>
              <strong>9</strong>
              <span>позиций в меню</span>
            </li>
            <li>
              <strong>1</strong>
              <span>кондитер — я</span>
            </li>
            <li>
              <strong>0</strong>
              <span>полуфабрикатов</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
