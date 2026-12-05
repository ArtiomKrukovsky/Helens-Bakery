import styles from './Logo.module.css';

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span className={`${styles.logo} ${tone === 'light' ? styles.light : ''}`}>
      <span className={styles.mark} aria-hidden="true">
        <img src="/images/logo.jpg" alt="" width={150} height={150} />
      </span>
      <span className={styles.text}>
        Helen's Bakery
        <small>десерты ручной работы</small>
      </span>
    </span>
  );
}
