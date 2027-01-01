import { INSTAGRAM_URL } from '../../config';
import { categories } from '../../data/products';
import type { CategoryId } from '../../types';
import { Logo } from '../Logo/Logo';
import styles from './Footer.module.css';

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
}

const footerCategories = categories.filter(({ id }) => id !== 'all');

export function Footer({ onSelectCategory }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <a className={styles.logoLink} href="#top" aria-label="Helen's Bakery — на главную">
              <Logo tone="light" />
            </a>
            <p className={styles.blurb}>
              Сладкому подарку повод не нужен. Пеку торты, пирожные, трайфлы, капкейки,
              бомбоньерки, кейкпопсы и эскимо ручной работы.
            </p>
          </div>

          <nav aria-label="Меню">
            <h2 className={styles.heading}>Меню</h2>
            <ul className={styles.list}>
              {footerCategories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => onSelectCategory(category.id)}
                  >
                    {category.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className={styles.bottom}>
          <span>© {year} Helen's Bakery. Испечено с маслом и терпением.</span>
          <div className={styles.bottomLinks}>
            <a
              className={styles.privacyLink}
              href="/privacy.html"
              target="_blank"
              rel="noreferrer noopener"
            >
              Политика конфиденциальности
            </a>
            <a
              className={styles.contact}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              Написать в Instagram <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
