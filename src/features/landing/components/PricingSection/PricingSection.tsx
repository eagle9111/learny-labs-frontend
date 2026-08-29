'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Mic, ListChecks } from 'lucide-react';
import { usePricing, PricingPack } from '../../hooks/usePricing';
import styles from './PricingSection.module.css';

export const PricingSection: React.FC = () => {
  const { packs } = usePricing();

  return (
    <section id="pricing" className={styles.sectionContainer}>
      {/* Rounded Black Background Surface */}
      <div className={styles.roundedBlackSurface}>
        {/* Clean Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <h2 className={styles.title}>Pricing</h2>
        </motion.div>

        {/* Dynamic Credit Packs Grid */}
        <div className={styles.packsGrid}>
          {packs.map((pack: PricingPack, idx: number) => {
            const isSale = pack.isSaleActive && pack.salePrice;

            return (
              <motion.div
                key={pack.id}
                className={styles.packCard}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, ease: 'easeOut', delay: idx * 0.06 }}
              >
                {/* Promotional Sale Badge */}
                {isSale && (pack.badgeText || pack.saleDiscountPercent) && (
                  <span className={styles.promoBadge}>
                    {pack.badgeText || `${pack.saleDiscountPercent}% OFF`}
                  </span>
                )}

                {/* Credits Header */}
                <div className={styles.cardHeader}>
                  <span className={styles.creditsAmount}>{pack.credits.toLocaleString()}</span>
                  <span className={styles.creditsLabel}>Credits</span>
                </div>

                {/* Price Display */}
                <div className={styles.priceRow}>
                  {isSale ? (
                    <>
                      <span className={styles.originalPriceCrossed}>{pack.price}</span>
                      <span className={styles.priceText}>{pack.salePrice}</span>
                    </>
                  ) : (
                    <span className={styles.priceText}>{pack.price}</span>
                  )}
                </div>

                {/* Calculations */}
                <div className={styles.calcsList}>
                  <div className={styles.calcItem}>
                    <Mic size={16} className={styles.calcIcon} />
                    <span className={styles.calcText}>{pack.sessionTime}</span>
                  </div>
                  <div className={styles.orDivider}>
                    <span className={styles.orText}>or</span>
                  </div>
                  <div className={styles.calcItem}>
                    <ListChecks size={16} className={styles.calcIcon} />
                    <span className={styles.calcText}>{pack.mcqQuestions}</span>
                  </div>
                </div>

                {/* Action CTA */}
                <div className={styles.cardActionRow}>
                  <Link href="/login" className={styles.cardActionBtn}>
                    <span>Get Started</span>
                    <ArrowRight size={14} className={styles.btnArrow} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Note: Mix services & billed individually */}
        <motion.div
          className={styles.noteContainer}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: 'easeOut', delay: 0.25 }}
        >
          <p className={styles.noteText}>
            Live sessions and MCQ estimates represent standalone usage. You can mix and match services freely — each service is billed separately based on your actual usage.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
