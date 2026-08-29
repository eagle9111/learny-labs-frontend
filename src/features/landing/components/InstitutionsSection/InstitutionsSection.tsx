'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Users, Globe, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useInstitutions } from '../../hooks/useInstitutions';
import { PublicInstitutionItem } from '@/core/apis/institutions.api';
import styles from './InstitutionsSection.module.css';

export const InstitutionsSection: React.FC = () => {
  const {
    institutions,
    isLoading,
    hoveredId,
    handleMouseEnter,
    handleMouseLeave,
  } = useInstitutions();

  // Duplicate items to create a seamless infinite scrolling track
  const marqueeItems = useMemo(() => {
    if (institutions.length === 0) return [];
    const repetitions = Math.max(4, Math.ceil(12 / institutions.length));
    const items: (PublicInstitutionItem & { uniqueKey: string })[] = [];
    for (let r = 0; r < repetitions; r++) {
      for (let i = 0; i < institutions.length; i++) {
        items.push({
          ...institutions[i],
          uniqueKey: `${institutions[i].id}-rep-${r}-${i}`,
        });
      }
    }
    return items;
  }, [institutions]);

  return (
    <section id="institutions" className={styles.sectionContainer}>
      {/* 1. Split Hero: Narrative & Register Button Beside Institutes Image */}
      <div className={styles.heroSplitGrid}>
        {/* Left Column: Text & Register Action */}
        <motion.div
          className={styles.headerColumn}
          initial={{ opacity: 0, x: -25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <h2 className={styles.title}>Built for Schools, Academies & Learning Centers.</h2>
          <p className={styles.subtitle}>
            Deploy dedicated Socratic AI tutors across your classrooms, track student comprehension gaps in real time, and empower educators with actionable learning insights.
          </p>

          <div className={styles.ctaRow}>
            <Link href="/login" className={styles.registerBtn}>
              <span>Register Your Institution</span>
              <ArrowRight size={16} className={styles.btnArrow} />
            </Link>
          </div>
        </motion.div>

        {/* Right Column: Image Card Beside Text */}
        <motion.div
          className={styles.imageColumn}
          initial={{ opacity: 0, x: 25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
        >
          <div className={styles.imageCardContainer}>
            <Image
              src="/images/institutes.jpeg"
              alt="Learny Labs for Universities and Institutions"
              width={600}
              height={400}
              className={styles.institutesImage}
              priority
            />
          </div>
        </motion.div>
      </div>

      {/* 2. Full-Width Clean Flat Gray Marquee (No Shadows, Opens Website only if present) */}
      {!isLoading && marqueeItems.length > 0 && (
        <div className={styles.fullWidthGrayWrapper}>
          <div className={styles.marqueeViewport}>
            <div className={styles.marqueeTrack}>
              {marqueeItems.map((inst) => {
                const nameParts = inst.name.trim().split(/\s+/);
                const initials = nameParts.length >= 2
                  ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
                  : inst.name.slice(0, 2).toUpperCase();
                const isHovered = hoveredId === inst.uniqueKey;
                const hasWebsite = Boolean(inst.website_url && inst.website_url.trim());
                const targetUrl = hasWebsite
                  ? (inst.website_url!.startsWith('http') ? inst.website_url! : `https://${inst.website_url}`)
                  : undefined;

                const cardContent = (
                  <>
                    {/* Pure Grayscale Logo with No Box or Border */}
                    <div className={styles.logoImageWrap}>
                      {inst.logo_url ? (
                        <img
                          src={inst.logo_url}
                          alt={inst.name}
                          className={`${styles.pureGrayLogo} ${isHovered ? styles.pureGrayLogoHovered : ''
                            }`}
                          loading="lazy"
                        />
                      ) : (
                        <span className={styles.pureMonogramText}>
                          {initials}
                        </span>
                      )}
                    </div>

                    {/* Name Directly Under Logo */}
                    <div className={styles.logoNameRow}>
                      <span className={`${styles.logoNameText} ${isHovered ? styles.logoNameTextHovered : ''}`}>
                        {inst.name}
                      </span>
                    </div>

                    {/* Clean Flat Hover Popover (Zero Shadow) */}
                    <div
                      className={`${styles.hoverPopover} ${isHovered ? styles.hoverPopoverVisible : ''
                        }`}
                    >
                      <div className={styles.popoverHeaderRow}>
                        <span className={styles.popoverTitle}>{inst.name}</span>
                        <CheckCircle2 size={13} className={styles.popoverCheck} />
                      </div>

                      <div className={styles.popoverRow}>
                        <Users size={12} className={styles.popoverIcon} />
                        <span className={styles.popoverText}>
                          <strong>{inst.students_count || 0}</strong> Students Enrolled
                        </span>
                      </div>

                      {hasWebsite && (
                        <div className={styles.popoverRow}>
                          <Globe size={12} className={styles.popoverIcon} />
                          <span className={styles.popoverActionText}>
                            Visit official website
                            <ExternalLink size={10} className={styles.externalIcon} />
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                );

                return hasWebsite ? (
                  <a
                    key={inst.uniqueKey}
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.pureLogoItem} ${styles.clickableLogoItem}`}
                    onMouseEnter={() => handleMouseEnter(inst.uniqueKey)}
                    onMouseLeave={handleMouseLeave}
                    aria-label={`Visit ${inst.name}'s official website`}
                  >
                    {cardContent}
                  </a>
                ) : (
                  <div
                    key={inst.uniqueKey}
                    className={styles.pureLogoItem}
                    onMouseEnter={() => handleMouseEnter(inst.uniqueKey)}
                    onMouseLeave={handleMouseLeave}
                  >
                    {cardContent}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
