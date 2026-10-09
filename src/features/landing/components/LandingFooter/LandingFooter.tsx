import Link from 'next/link';
import Image from 'next/image';
import logo from '@/assets/logo/learny_labs_icon.png';
import styles from './LandingFooter.module.css';
export function LandingFooter() {
  return <footer className={styles.footer}>
    <div className={styles.grid}>
      <div className={styles.brand}><Link href="/"><Image src={logo} alt="" width={28} height={28} /><span>Learny Labs</span></Link><p>Your personal learning tutor.</p></div>
      <nav aria-label="Product links"><h2>Product</h2><Link href="/#features">Features</Link><Link href="/#how-it-works">How it works</Link><Link href="/pricing">Pricing</Link><Link href="/login">Log in</Link></nav>
      <nav aria-label="Company links"><h2>Company</h2><Link href="/contact">Contact &amp; support</Link><Link href="/#faq">Questions</Link></nav>
      <nav aria-label="Policy links"><h2>Policies</h2><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund">Refund policy</Link></nav>
    </div>
    <div className={styles.bottom}><span>© 2026 Learny Labs</span><span>Learn with your own tutor.</span></div>
  </footer>;
}
