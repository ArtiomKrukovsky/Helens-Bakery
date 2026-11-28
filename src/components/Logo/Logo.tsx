import styles from './Logo.module.css';

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span className={`${styles.logo} ${tone === 'light' ? styles.light : ''}`}>
      <span className={styles.mark} aria-hidden="true">
        H
      </span>
      <span className={styles.text}>
        Helen's Bakery
        <small>десерты ручной работы</small>
      </span>
    </span>
  );
}
