import styles from './Story.module.css';

export function Story() {
  return (
    <section className="section" id="story">
      <div className={`wrap ${styles.grid}`}>
        <div>
          <p className="eyebrow">Обо мне</p>
          <h2 className={styles.title}>
            Привет,
            <br />
            я Алёна.
          </h2>
        </div>

        <div>
          <p className={styles.text}>
            Кондитер из Гродно. Пеку торты, пирожные и тарталетки — сама, на своей кухне.
          </p>
          <p className={styles.text}>
            Люблю, когда десерт попадает в точку: не просто красивый, а вкусный до последней
            ложки. Сладкому подарку повод не нужен — испеку и на праздник, и просто к чаю.
          </p>
          <p className={styles.text}>
            Напишите в Direct: обсудим вкус, размер и дату.
          </p>
        </div>
      </div>
    </section>
  );
}
