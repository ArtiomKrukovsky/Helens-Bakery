import { CONTACT_EMAIL, INSTAGRAM_URL, TELEGRAM_URL } from '../../config';
import type { CategoryId } from '../../types';
import { Logo } from '../Logo/Logo';
import styles from './Footer.module.css';

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <a className={styles.logoLink} href="#top" aria-label="Helen's Bakery — на главную">
              <Logo tone="light" />
            </a>
            <p className={styles.blurb}>
              Десерты ручной работы на заказ. Пеку и доставляю по городу.
            </p>
          </div>

          <nav aria-label="Меню">
            <h2 className={styles.heading}>Меню</h2>
            <ul className={styles.list}>
              <li>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => onSelectCategory('all')}
                >
                  Все
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => onSelectCategory('cakes')}
                >
                  Торты
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => onSelectCategory('desserts')}
                >
                  Пирожные
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => onSelectCategory('tartelettes')}
                >
                  Тарталетки
                </button>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className={styles.heading}>Связаться</h2>
            <ul className={styles.list}>
              <li>
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer noopener">
                  Instagram
                </a>
              </li>
              <li>
                <a href={TELEGRAM_URL} target="_blank" rel="noreferrer noopener">
                  Telegram
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© 2026 Helen's Bakery. Испечено с маслом и терпением.</span>
          <span>Заказы — в Instagram.</span>
        </div>
      </div>
    </footer>
  );
}
