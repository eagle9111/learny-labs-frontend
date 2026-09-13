'use client';

import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Mic, ListChecks } from 'lucide-react';
import { usePricing, PricingPack } from '../../hooks/usePricing';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './PricingSection.module.css';

export const PricingSection: React.FC = () => {
  const {
    packs,
    activeCategory,
    setActiveCategory,
    activeTabConfig,
    categories,
  } = usePricing();

  return (
    <section id="pricing" className={styles.sectionContainer}>
      {/* Rounded Black Background Surface */}
      <div className={styles.roundedBlackSurface}>
        {/* Clean Header with Title & Simple Switch on the Right */}
        <motion.div
          className={styles.header}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0)}
        >
          <h2 className={styles.title}>Pricing</h2>

          {/* Simple switch on the right side of the title (rendered when multiple categories exist) */}
          {categories.length > 1 && (
            <div
              className={styles.simpleSwitch}
              role="tablist"
              aria-label="Pricing audience switcher"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.switchBtn} ${isActive ? styles.switchBtnActive : ''}`}
                    onClick={() => setActiveCategory(cat.key)}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activePricingTabIndicator"
                        className={styles.activePill}
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    <span className={styles.switchText}>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Dynamic Credit Packs Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            className={styles.packsGrid}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {packs.length === 0 ? (
              <div className={styles.emptyContainer}>
                <h3 className={styles.emptyTitle}>Pricing Plans Coming Soon</h3>
                <p className={styles.emptyText}>
                  We are updating our plans and credit pricing. Check back shortly or contact our team for early access.
                </p>
              </div>
            ) : (
              packs.map((pack: PricingPack, idx: number) => {
                const isSale = pack.isSaleActive && pack.salePrice;

                return (
                  <motion.div
                    key={pack.id}
                    className={styles.packCard}
                    initial={LANDING_ANIMATION.initial}
                    animate={LANDING_ANIMATION.animate}
                    transition={getLandingTransition(idx * 0.08)}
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

                    {/* Action CTA with Category-Specific Route */}
                    <div className={styles.cardActionRow}>
                      <Link href={activeTabConfig.ctaHref} className={styles.cardActionBtn}>
                        <span>{activeTabConfig.ctaText}</span>
                        <ArrowRight size={14} className={styles.btnArrow} />
                      </Link>
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </AnimatePresence>

        {/* Note: Mix services & billed individually */}
        {packs.length > 0 && (
          <motion.div
            className={styles.noteContainer}
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.15)}
          >
            <p className={styles.noteText}>
              Live sessions and MCQ estimates represent standalone usage. You can mix and match services freely — each service is billed separately based on your actual usage.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};
