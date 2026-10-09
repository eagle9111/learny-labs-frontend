'use client';
import Link from 'next/link';
import { Plus, Minus } from 'lucide-react';
import { PRICING_FAQ_ITEMS } from '../../constants/pricing-faq.constants';
import { FAQ_ITEMS } from '../../constants/faq.constants';
import { useFAQ } from '../../hooks/useFAQ';
import { trackLandingEvent } from '../../services/landing-analytics.service';
import styles from './FAQSection.module.css';
export function FAQSection({ variant = 'marketing' }: { variant?: 'marketing' | 'pricing' }) {
  const { faqs, openId, toggleFAQ } = useFAQ(variant === 'pricing' ? PRICING_FAQ_ITEMS : FAQ_ITEMS);
  return <section id="faq" className={styles.section}><div className={styles.inner}>
    <div className={styles.heading}>{variant === 'pricing' ? <><h2>Frequently Asked Questions</h2><p>Everything you need to know about our voice classroom, smart study materials, and credit packs.</p><Link href="/login">Start Learning Today →</Link></> : <><h2>A few things<br />you might be wondering.</h2><p>Still have a question?<br /><Link href="/contact">Talk to us ↗</Link></p></>}</div>
    <div className={styles.list}>{faqs.map(faq => <div className={styles.item} key={faq.id}>
      <h3><button type="button" id={`question-${faq.id}`} aria-expanded={openId === faq.id} aria-controls={`answer-${faq.id}`} onClick={() => { toggleFAQ(faq.id); if (openId !== faq.id) trackLandingEvent('faq_opened', { question: faq.id }); }}>{faq.question}{openId === faq.id ? <Minus size={18} /> : <Plus size={18} />}</button></h3>
      <div id={`answer-${faq.id}`} role="region" aria-labelledby={`question-${faq.id}`} hidden={openId !== faq.id} className={styles.answer}><p>{faq.answer}</p>{faq.id === 'policies' && <div className={styles.links}><Link href="/pricing">Pricing</Link><Link href="/terms">Terms</Link><Link href="/refund">Refund policy</Link></div>}</div>
    </div>)}</div>
  </div></section>;
}
