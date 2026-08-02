'use client';

import React, { useState } from 'react';
import { X, Sparkles, Mic, Layout, RotateCcw, Maximize2, MessageSquare, VolumeX, Video, ShieldCheck } from 'lucide-react';
import styles from './ClassroomHelpModal.module.css';

interface ClassroomHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClassroomHelpModal: React.FC<ClassroomHelpModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'basics' | 'recording' | 'board' | 'memory' | 'tips'>('basics');

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <div className={styles.headerIconWrapper}>
              <Sparkles size={22} />
            </div>
            <div>
              <h2>How to Use AI Tutor</h2>
              <p>Master your live classroom experience with simple tips & tricks</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close help modal">
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className={styles.tabsRow}>
          <button
            className={`${styles.tabBtn} ${activeTab === 'basics' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('basics')}
          >
            Voice & Chat Basics
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'recording' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('recording')}
          >
            Local Recording
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'board' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('board')}
          >
            Live Blackboard
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'memory' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('memory')}
          >
            Board Memory & Restore
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'tips' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('tips')}
          >
            Study Hacks
          </button>
        </div>

        {/* Body Content */}
        <div className={styles.bodyContent}>
          {activeTab === 'basics' && (
            <>
              <h3 className={styles.sectionTitle}>Voice & Interaction Basics</h3>
              <div className={styles.guideGrid}>
                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Mic size={18} />
                    </div>
                    <h4>Natural Voice Dialogue</h4>
                  </div>
                  <p>Speak naturally into your microphone. The AI Tutor listens continuously and responds with clear, human speech.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <MessageSquare size={18} />
                    </div>
                    <h4>Text & Hybrid Input</h4>
                  </div>
                  <p>Prefer typing? Use the bottom chat bar to type questions or math problems anytime during your session.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <VolumeX size={18} />
                    </div>
                    <h4>Instant Interrupt & Mute</h4>
                  </div>
                  <p>Simply start speaking or tap the microphone button to interrupt the AI immediately if you want to clarify a point.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Sparkles size={18} />
                    </div>
                    <h4>Real-time Pacing</h4>
                  </div>
                  <p>Ask the AI to slow down, explain simpler, or give more examples. The AI adapts its speed to your pace.</p>
                </div>
              </div>

              <div className={styles.tipBox}>
                <strong>Pro Tip:</strong> Open the Transcripts panel anytime to review past spoken messages or copy notes.
              </div>
            </>
          )}

          {activeTab === 'recording' && (
            <>
              <h3 className={styles.sectionTitle}>Local Screen & Audio Recording</h3>
              <div className={styles.guideGrid}>
                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Video size={18} />
                    </div>
                    <h4>Clean Tab Capture</h4>
                  </div>
                  <p>Tap the Record button in the control bar to capture your screen video, student speech, and AI responses cleanly.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <ShieldCheck size={18} />
                    </div>
                    <h4>100% Local Device Storage</h4>
                  </div>
                  <p>All video files are saved directly to your local device downloads folder. Nothing is sent to external servers.</p>
                </div>
              </div>

              <div className={styles.tipBox}>
                <strong>Privacy Guaranteed:</strong> Your screen recordings remain 100% private on your own device.
              </div>
            </>
          )}

          {activeTab === 'board' && (
            <>
              <h3 className={styles.sectionTitle}>Interactive Live Blackboard</h3>
              <div className={styles.guideGrid}>
                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Layout size={18} />
                    </div>
                    <h4>Smart Screen Layout</h4>
                  </div>
                  <p>The blackboard automatically arranges cards so everything is clean, balanced, and easy to read on your screen.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Sparkles size={18} />
                    </div>
                    <h4>Interactive Visuals</h4>
                  </div>
                  <p>The AI automatically generates clear tables, charts, diagrams, and math formulas to help explain complex topics.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Maximize2 size={18} />
                    </div>
                    <h4>Full Detail View</h4>
                  </div>
                  <p>Click any card to inspect it in full screen and copy notes or formulas with a single tap.</p>
                </div>
              </div>

              <div className={styles.tipBox}>
                <strong>Visual Learning:</strong> Tell the AI: <em>"Can you draw a chart for this comparison?"</em> or <em>"Put this into a table!"</em> and it will render on the board.
              </div>
            </>
          )}

          {activeTab === 'memory' && (
            <>
              <h3 className={styles.sectionTitle}>Board Memory & Undo</h3>
              <div className={styles.guideGrid}>
                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <RotateCcw size={18} />
                    </div>
                    <h4>Full Board History</h4>
                  </div>
                  <p>When notes or drawings are cleared from the screen, they are safely stored in memory—nothing is lost.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Sparkles size={18} />
                    </div>
                    <h4>Easy Restoration</h4>
                  </div>
                  <p>Just say: <em>"Bring back the last table"</em> or <em>"Restore that diagram"</em> to bring any item back instantly.</p>
                </div>
              </div>

              <div className={styles.tipBox}>
                <strong>Always Saved:</strong> Pick up right where you left off whenever you re-open your session with all your visuals saved.
              </div>
            </>
          )}

          {activeTab === 'tips' && (
            <>
              <h3 className={styles.sectionTitle}>High-Impact Study Hacks</h3>
              <div className={styles.guideGrid}>
                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Sparkles size={18} />
                    </div>
                    <h4>Diagnostic Practice</h4>
                  </div>
                  <p>Ask: <em>"Test me with 3 quick questions on what we just learned!"</em> to reinforce your recall.</p>
                </div>

                <div className={styles.guideCard}>
                  <div className={styles.guideCardHeader}>
                    <div className={styles.guideIconWrapper}>
                      <Layout size={18} />
                    </div>
                    <h4>Step-by-Step Breakdown</h4>
                  </div>
                  <p>If a solution feels complex, say: <em>"Break this down step-by-step on the board."</em></p>
                </div>
              </div>

              <div className={styles.tipBox}>
                <strong>Language Support:</strong> The AI speaks fluently in multiple languages. Ask it to explain in Japanese, Spanish, or Arabic anytime!
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
