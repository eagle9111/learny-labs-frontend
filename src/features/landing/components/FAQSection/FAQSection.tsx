'use client';

import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ArrowRight } from 'lucide-react';
import { useFAQ, FAQItem } from '../../hooks/useFAQ';
import { TypewriterText } from '../TypewriterText/TypewriterText';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './FAQSection.module.css';

export const FAQSection: React.FC = () => {
  const { faqs, openId, toggleFAQ } = useFAQ();

  return (
    <section id="faq" className={styles.sectionContainer}>
      <div className={styles.faqSplitGrid}>
        {/* Left Column: Heading, Subtitle & Action CTA (Zero Badges) */}
        <motion.div
          className={styles.leftColumn}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0)}
        >
          <h2 className={styles.title}>
            Frequently Asked Questions
          </h2>
          <p className={styles.subtitle}>
            <TypewriterText
              text="Explore how Learny Labs combines real-time Socratic voice tutoring, automatic session memory, weakness diagnostics, and flexible credit packs."
              speed={8}
              delay={40}
            />
          </p>

          <div className={styles.ctaRow}>
            <Link href="/login" className={styles.primaryCtaBtn}>
              <span>Start Learning Today</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </motion.div>

        {/* Right Column: Clean Accordion Stack (Zero Badges) */}
        <motion.div
          className={styles.rightColumn}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0.12)}
        >
          <div className={styles.accordionList}>
            {faqs.map((faq: FAQItem) => {
              const isOpen = openId === faq.id;

              return (
                <div
                  key={faq.id}
                  className={`${styles.faqCard} ${isOpen ? styles.faqCardOpen : ''}`}
                >
                  <button
                    type="button"
                    className={styles.faqQuestionBtn}
                    onClick={() => toggleFAQ(faq.id)}
                    aria-expanded={isOpen}
                  >
                    <span className={styles.questionText}>{faq.question}</span>
                    <div
                      className={`${styles.iconWrap} ${
                        isOpen ? styles.iconWrapRotated : ''
                      }`}
                    >
                      <Plus size={18} />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className={styles.faqAnswerWrap}
                      >
                        <p className={styles.answerText}>{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
