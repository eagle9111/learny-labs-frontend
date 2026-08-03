'use client';

import React from 'react';
import Image from 'next/image';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { X, Sparkles, Mic, Layout, RotateCcw, Maximize2, MessageSquare, VolumeX, Video, ShieldCheck, HelpCircle, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import styles from './ClassroomHelpModal.module.css';

interface ClassroomHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface GuideItem {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  tip?: string;
  tag?: string;
}

interface GuideSection {
  category: string;
  items: GuideItem[];
}

const HELP_SECTIONS: GuideSection[] = [
  {
    category: 'Voice & AI Interactions',
    items: [
      {
        id: 'natural-voice',
        icon: <Mic size={20} />,
        title: 'Natural Voice Dialogue',
        description: 'Speak naturally into your microphone. The AI Tutor listens continuously and responds with human-like speech.',
        tag: 'Voice'
      },
      {
        id: 'hybrid-input',
        icon: <MessageSquare size={20} />,
        title: 'Text & Chat Input',
        description: 'Prefer typing? Use the bottom text bar or Transcripts panel to type questions or math problems anytime.',
        tag: 'Text'
      },
      {
        id: 'instant-interrupt',
        icon: <VolumeX size={20} />,
        title: 'Instant AI Interrupt',
        description: 'Start speaking or tap the Interrupt button to pause the AI instantly whenever you want to clarify a point.',
        tag: 'Control'
      },
      {
        id: 'speech-pacing',
        icon: <Sparkles size={20} />,
        title: 'Real-time Pacing & Speed',
        description: 'Tell the AI to slow down, explain simpler, or give more examples. It adapts to your learning pace.',
        tag: 'Pacing'
      }
    ]
  },
  {
    category: 'Interactive Live Blackboard',
    items: [
      {
        id: 'smart-layout',
        icon: <Layout size={20} />,
        title: 'Smart Screen Layout',
        description: 'The blackboard automatically arranges explanation cards so everything stays clean, balanced, and easy to read.',
        tag: 'Visual'
      },
      {
        id: 'visual-charts',
        icon: <Layers size={20} />,
        title: 'Interactive Visuals & Formulas',
        description: 'The AI generates tables, graphs, charts, and formulas on demand. Say "Put this in a table!" to trigger visual cards.',
        tag: 'Board'
      },
      {
        id: 'full-detail-view',
        icon: <Maximize2 size={20} />,
        title: 'Full Detail Inspection',
        description: 'Tap the maximize icon on any board card to inspect notes in full screen and copy formulas with a single tap.',
        tag: 'Inspect'
      }
    ]
  },
  {
    category: 'Board Memory & Recall',
    items: [
      {
        id: 'full-history',
        icon: <RotateCcw size={20} />,
        title: 'Persistent Board Memory',
        description: 'When notes are cleared from the screen, they remain stored in session memory—nothing is lost.',
        tag: 'Memory'
      },
      {
        id: 'easy-restore',
        icon: <BookOpen size={20} />,
        title: 'Voice Restoration',
        description: 'Just say: "Bring back the last table" or "Restore that diagram" to bring any past visual card back instantly.',
        tag: 'Recall'
      }
    ]
  },
  {
    category: 'Local Recording & Privacy',
    items: [
      {
        id: 'screen-record',
        icon: <Video size={20} />,
        title: 'Clean Screen & Audio Capture',
        description: 'Tap Record in controls to capture your session video, student speech, and AI responses directly.',
        tag: 'Recorder'
      },
      {
        id: 'local-privacy',
        icon: <ShieldCheck size={20} />,
        title: '100% Local Device Storage',
        description: 'All recordings are saved directly to your local downloads folder. Nothing is stored on external servers.',
        tag: 'Privacy'
      }
    ]
  },
  {
    category: 'Study Hacks & Shortcuts',
    items: [
      {
        id: 'diagnostic-quiz',
        icon: <CheckCircle2 size={20} />,
        title: 'Diagnostic Self-Testing',
        description: 'Ask: "Quiz me with 3 quick questions on what we just covered" to reinforce active recall.',
        tag: 'Quiz'
      },
      {
        id: 'multi-language',
        icon: <HelpCircle size={20} />,
        title: 'Multi-Language Support',
        description: 'The AI Tutor speaks fluently in multiple languages. Ask it to explain in Japanese, Spanish, or Arabic anytime.',
        tag: 'Language'
      }
    ]
  }
];

export const ClassroomHelpModal: React.FC<ClassroomHelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <div className={styles.headerIconWrapper}>
              <Image src={learnyLabsLogo} alt="Learny Labs Logo" width={26} height={26} priority className={styles.logoImage} />
            </div>
            <div>
              <h2>AI Tutor Guide & Capabilities</h2>
              <p>Everything you can do in your interactive live classroom</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close help modal">
            <X size={20} />
          </button>
        </div>

        {/* Continuous List Body */}
        <div className={styles.bodyContent}>
          {HELP_SECTIONS.map((section) => (
            <div key={section.category} className={styles.sectionGroup}>
              <h3 className={styles.sectionHeader}>{section.category}</h3>
              
              <div className={styles.itemList}>
                {section.items.map((item) => (
                  <div key={item.id} className={styles.listItemCard}>
                    <div className={styles.itemIconBox}>
                      {item.icon}
                    </div>
                    <div className={styles.itemMainInfo}>
                      <div className={styles.itemHeaderRow}>
                        <h4 className={styles.itemTitle}>{item.title}</h4>
                        {item.tag && <span className={styles.itemTagBadge}>{item.tag}</span>}
                      </div>
                      <p className={styles.itemDescription}>{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer info banner */}
        <div className={styles.modalFooter}>
          <p className={styles.footerNote}>
            💡 <strong>Pro Tip:</strong> You can ask the AI Tutor to adapt its explanations or create custom quizzes anytime using your voice or chat!
          </p>
        </div>
      </div>
    </div>
  );
};

