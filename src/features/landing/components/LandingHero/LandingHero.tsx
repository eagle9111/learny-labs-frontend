import Link from 'next/link';
import { ArrowDown, ArrowRight, AudioLines, BookOpen, PenLine } from 'lucide-react';
import styles from './LandingHero.module.css';

export function LandingHero() {
  return (
    <section className={styles.hero} aria-label="Hero">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 className={styles.headline}>
            <span className={styles.lineOne}>
              <span className={styles.shimmerOne}>Understand more.</span>
            </span>
            <span className={styles.lineTwo}>
              <span className={styles.shimmerTwo}>One conversation at a time.</span>
            </span>
          </h1>
          <p className={styles.subtitle}>
            Ask freely. See ideas take shape on the board.
            Learn with a tutor that moves at your pace.
          </p>
          <div className={styles.actions}>
            <Link href="/login?mode=register" className={styles.primary}>
              Get started <ArrowRight size={16} />
            </Link>
            <a href="#how-it-works" className={styles.secondary}>
              How it works <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <div className={styles.bottom}>
        <ul className={styles.capabilities} aria-label="Ways to learn">
          <li><AudioLines size={17} aria-hidden="true" />Talk naturally</li>
          <li><PenLine size={17} aria-hidden="true" />See it explained</li>
          <li><BookOpen size={17} aria-hidden="true" />Bring your materials</li>
        </ul>
        <a href="#how-it-works" className={styles.scrollLink}>
          Explore Learny Labs <ArrowDown size={15} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

