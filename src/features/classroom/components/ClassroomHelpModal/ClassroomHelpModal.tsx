'use client';

import React from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { useClassroomGuide } from '../../hooks/useClassroomGuide';
import styles from './ClassroomHelpModal.module.css';

interface ClassroomHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClassroomHelpModal: React.FC<ClassroomHelpModalProps> = ({ isOpen, onClose }) => {
  const { items, openId, toggleItem } = useClassroomGuide();

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <div className={styles.headerIconWrapper}>
              <Image src={learnyLabsLogo} alt="Learny Labs" width={22} height={22} priority className={styles.logoImage} />
            </div>
            <div>
              <h2 className={styles.modalHeading}>Blackboard & AI Guide</h2>
              <p className={styles.modalSubheading}>Interactive tools, commands, and study workflows</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close guide modal">
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className={styles.bodyContent}>
          <div className={styles.accordionList}>
            {items.map((item) => {
              const isOpenCard = openId === item.id;
              const cardClass = `${styles.faqCard} ${isOpenCard ? styles.faqCardOpen : ''}`;
              const iconClass = `${styles.iconWrap} ${isOpenCard ? styles.iconWrapRotated : ''}`;

              return (
                <div key={item.id} className={cardClass}>
                  <button
                    type="button"
                    className={styles.faqQuestionBtn}
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpenCard}
                  >
                    <span className={styles.questionText}>{item.question}</span>
                    <div className={iconClass}>
                      <Plus size={15} />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpenCard && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className={styles.faqAnswerWrap}
                      >
                        <p className={styles.answerText}>{item.answer}</p>
                        {item.exampleCommands.length > 0 && (
                          <div className={styles.commandsSection}>
                            <p className={styles.commandsLabel}>Try saying or doing:</p>
                            <div className={styles.commandsList}>
                              {item.exampleCommands.map((cmd) => (
                                <span key={cmd} className={styles.commandPill}>
                                  {cmd}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
