import type { Metadata } from 'next';
import Link from 'next/link';
import { LandingNavbar } from '@/features/landing/components/LandingNavbar/LandingNavbar';
import { LandingFooter } from '@/features/landing/components/LandingFooter/LandingFooter';
import { ProductPreview, TranscriptPreview, QuizPreview, MaterialsPreview } from '@/features/landing/components/ProductPreview/ProductPreview';
import styles from './page.module.css';
export const metadata: Metadata = { title: 'Design reference', robots: { index: false, follow: false } };
export default function DesignPage() {
  return <><LandingNavbar /><main className={styles.main}>
    <h1>Learny Labs design reference.</h1><p>Strict monochrome. No badges. Product first.</p>
    <section><h2>Surfaces and typography</h2><div className={styles.swatches}><div>Ink · #0A0A0A</div><div>Paper · #FFFFFF</div><div>Warm paper · #F6F6F3</div></div><h3>Geist Sans / Geist Mono</h3><p>Headings use medium weight. Captions use mono. Body text stays at 16px or above.</p></section>
    <section><h2>Actions and focus</h2><div className={styles.actions}><Link href="/login?mode=register" className={styles.primary}>Get started</Link><Link href="/#features" className={styles.outline}>See the classroom</Link><button className={styles.primary} disabled>One moment…</button></div><p>Every action is at least 44px tall. Use Tab to inspect focus rings.</p></section>
    <section><h2>Classroom preview</h2><ProductPreview /></section>
    <section><h2>Learning tools</h2><div className={styles.cards}><TranscriptPreview /><QuizPreview /><MaterialsPreview /></div></section>
  </main><LandingFooter /></>;
}
