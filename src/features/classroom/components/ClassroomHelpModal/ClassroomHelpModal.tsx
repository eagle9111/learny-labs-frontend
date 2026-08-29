'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import styles from './ClassroomHelpModal.module.css';

interface ClassroomHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface GuideItem {
  id: string;
  question: string;
  answer: string;
}

const GUIDE_ITEMS: GuideItem[] = [
  {
    id: 'socratic-tutoring',
    question: 'How is Socratic voice tutoring different from standard AI chatbots?',
    answer:
      'Instead of dumping quick answers for you to copy, your Learny Labs Tutor speaks with you in real time to guide your thinking. It asks clarifying questions, breaks down complex problems into manageable steps, and ensures you understand the core concepts before moving forward.'
  },
  {
    id: 'instant-interrupt',
    question: 'Can I interrupt the tutor while it is speaking?',
    answer:
      'Yes, absolutely. Start speaking naturally into your microphone or tap the Interrupt button in the controls. The tutor instantly stops speaking and listens to your question, objection, or clarification.'
  },
  {
    id: 'multi-language',
    question: 'Which languages does the Learny Labs Tutor speak fluently?',
    answer:
      'The Learny Labs Tutor supports English, Arabic, Spanish, French, and German with authentic native neural pronunciation and Modern Standard Arabic diacritics. You can switch languages or ask for explanations in any language at any time.'
  },
  {
    id: 'canvas-simulations',
    question: 'How do interactive HTML5 Canvas simulations work?',
    answer:
      'Just say "Build a simulation for wave optics" or "Show a pendulum simulation." The tutor generates a live interactive physics or math animation directly on your blackboard, equipped with real-time parameter sliders you can drag to observe dynamic changes.'
  },
  {
    id: 'smart-blackboard',
    question: 'What types of visual notes can the blackboard display?',
    answer:
      'The blackboard automatically tiles and organizes structured markdown notes, LaTeX mathematical equations, interactive diagrams, charts, visual image references, and full JavaScript code editors.'
  },
  {
    id: 'full-inspection',
    question: 'Can I inspect notes in full screen or run code?',
    answer:
      'Tap the maximize icon on any blackboard card to inspect formulas in full detail, copy text with a single tap, or execute live code directly inside the built-in sandbox editor.'
  },
  {
    id: 'session-memory',
    question: 'How long does continuous session memory last?',
    answer:
      'You can hold continuous live tutoring sessions for up to 1 hour with persistent memory. The tutor remembers every equation, question, and concept covered. Say "Bring back that previous table" or "Restore our earlier diagram" to recover cleared notes instantly.'
  },
  {
    id: 'diagnostic-mcq',
    question: 'How do I trigger diagnostic practice quizzes?',
    answer:
      'Simply ask: "Quiz me with 3 quick questions on what we just covered." The tutor will render interactive Multiple Choice Questions (MCQ) on your board to test your active recall and track your mastery score.'
  },
  {
    id: 'weakness-profiler',
    question: 'How does the platform track my weaknesses and knowledge gaps?',
    answer:
      'As you solve problems and answer questions, the system monitors your accuracy, hesitation patterns, and recurring mistakes. It builds a personal diagnostic profile to adapt future sessions to your specific weak areas.'
  },
  {
    id: 'curriculum-ingestion',
    question: 'Can I study using my own school or university syllabus?',
    answer:
      'Yes. You can upload lecture PDFs, homework sheets, or past exams to your project library. The tutor reads your documents and tailors every explanation and problem set to your exact curriculum.'
  },
  {
    id: 'client-privacy',
    question: 'How is my voice audio and session privacy protected?',
    answer:
      'All microphone speech recognition runs client-side on your device. Zero voice audio files or acoustic recordings are ever stored on our backend servers. Screen recordings save directly to your local computer.'
  }
];

export const ClassroomHelpModal: React.FC<ClassroomHelpModalProps> = ({ isOpen, onClose }) => {
  const [openId, setOpenId] = useState<string | null>('socratic-tutoring');

  if (!isOpen) return null;

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <div className={styles.headerIconWrapper}>
              <Image src={learnyLabsLogo} alt="Learny Labs" width={24} height={24} priority className={styles.logoImage} />
            </div>
            <div>
              <h2 className={styles.modalHeading}>Learny Labs Tutor Guide & Capabilities</h2>
              <p className={styles.modalSubheading}>Everything you can do in your live interactive Socratic classroom with Learny Labs Tutor</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close help modal">
            <X size={18} />
          </button>
        </div>

        {/* Accordion FAQ Body (Zero Badges) */}
        <div className={styles.bodyContent}>
          <div className={styles.accordionList}>
            {GUIDE_ITEMS.map((item) => {
              const isOpen = openId === item.id;

              return (
                <div key={item.id} className={`${styles.faqCard} ${isOpen ? styles.faqCardOpen : ''}`}>
                  <button
                    type="button"
                    className={styles.faqQuestionBtn}
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                  >
                    <span className={styles.questionText}>{item.question}</span>
                    <div className={`${styles.iconWrap} ${isOpen ? styles.iconWrapRotated : ''}`}>
                      <Plus size={16} />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className={styles.faqAnswerWrap}
                      >
                        <p className={styles.answerText}>{item.answer}</p>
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
