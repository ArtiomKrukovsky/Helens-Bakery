import styles from './Announcement.module.css';

export function Announcement() {
  return (
    <div className={styles.bar}>
      Десерты на заказ <span>·</span> Ручная работа <span>·</span> Доставка по городу
    </div>
  );
}
