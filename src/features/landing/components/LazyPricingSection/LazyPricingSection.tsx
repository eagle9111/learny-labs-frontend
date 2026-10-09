'use client';

import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { useLazySection } from '../../hooks/useLazySection';
import styles from './LazyPricingSection.module.css';

const PricingSection = lazy(() =>
  import('../PricingSection/PricingSection').then((module) => ({
    default: module.PricingSection,
  }))
);

function PricingPlaceholder() {
  return <section id="pricing" className={styles.placeholder} aria-label="Pricing is loading">
    <Loader2 size={28} className={styles.spinner} aria-hidden="true" />
    <span>Loading pricing</span>
  </section>;
}

export function LazyPricingSection() {
  const { sectionRef, shouldRender } = useLazySection();

  return <div ref={sectionRef} className={styles.wrapper}>
    {shouldRender ? <Suspense fallback={<PricingPlaceholder />}><PricingSection /></Suspense> : <PricingPlaceholder />}
  </div>;
}
