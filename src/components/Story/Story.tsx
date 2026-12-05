import styles from './Story.module.css';

export function Story() {
  return (
    <section className="section" id="story">
      <div className="wrap">
        <div className={styles.inner}>
          <p className="eyebrow">Обо мне</p>
          <h2 className="sectionTitle">Пеку вручную, на заказ.</h2>
          <p className="sectionLead">
            Люблю, когда десерт попадает в точку: не просто красивый, а вкусный до последней
            ложки. Сладкому подарку повод не нужен — испеку и на праздник, и просто к чаю.
          </p>
          <p className={styles.sign}>— Алёна</p>
        </div>
      </div>
    </section>
  );
}
