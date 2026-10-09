'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ArrowRight } from 'lucide-react';
import learnyLogo from '@/assets/logo/learny_labs_icon.png';
import { useLandingNav } from '../../hooks/useLandingNav';
import styles from './LandingNavbar.module.css';
export interface LandingNavbarProps {
  solid?: boolean;
}

export function LandingNavbar({ solid = false }: LandingNavbarProps) {
  const { isScrolled, isMobileMenuOpen, toggleMobileMenu, closeMobileMenu, handleNavClick, user, getWorkspaceUrl, getWorkspaceLoginUrl } = useLandingNav();
  return <header className={`${styles.header} ${solid ? styles.solid : ''} ${isScrolled ? styles.scrolled : ''} ${isMobileMenuOpen ? styles.menuOpen : ''}`}>
    <div className={styles.inner}>
      <Link href="/" className={styles.logo} aria-label="Learny Labs home"><Image src={learnyLogo} alt="" width={28} height={28} priority /><span>Learny Labs</span></Link>
      <nav className={styles.desktop} aria-label="Main navigation">
        <Link href="/#features" onClick={e => handleNavClick(e, '#features')}>Features</Link>
        <Link href="/#how-it-works" onClick={e => handleNavClick(e, '#how-it-works')}>How it works</Link>
        <Link href="/pricing">Pricing</Link><Link href="/contact">Contact</Link>
      </nav>
      <div className={styles.actions}>{user ? <a href={getWorkspaceUrl()} className={styles.cta}>Open workspace <ArrowRight size={15} /></a> : <><a href={getWorkspaceLoginUrl()} suppressHydrationWarning>Log in</a><a href={getWorkspaceLoginUrl('register')} className={styles.cta} data-landing-action="nav" suppressHydrationWarning>Get started <ArrowRight size={15} /></a></>}</div>
      <button type="button" className={styles.toggle} onClick={toggleMobileMenu} aria-label={isMobileMenuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={isMobileMenuOpen} aria-controls="mobile-navigation">{isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}</button>
    </div>
    {isMobileMenuOpen && <nav id="mobile-navigation" className={styles.mobile} aria-label="Mobile navigation">
      <Link href="/#features" onClick={e => handleNavClick(e, '#features')}>Features</Link>
      <Link href="/#how-it-works" onClick={e => handleNavClick(e, '#how-it-works')}>How it works</Link>
      <Link href="/pricing" onClick={closeMobileMenu}>Pricing</Link><Link href="/contact" onClick={closeMobileMenu}>Contact</Link>
      <div className={styles.mobileActions}>{user ? <a href={getWorkspaceUrl()} className={styles.cta}>Open workspace</a> : <><a href={getWorkspaceLoginUrl()} onClick={closeMobileMenu}>Log in</a><a href={getWorkspaceLoginUrl('register')} className={styles.cta} onClick={closeMobileMenu} data-landing-action="mobile-nav">Get started <ArrowRight size={18} /></a></>}</div>
    </nav>}
  </header>;
}
