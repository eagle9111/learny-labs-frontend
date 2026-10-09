'use client';

import React from 'react';
import {
  Activity,
  BookOpen,
  FileText,
  GitBranch,
  ListChecks,
  MessageSquare,
  Mic,
  UploadCloud,
} from 'lucide-react';
import { useSimulationPreview } from '../../hooks/useSimulationPreview';
import { useQuizPreview } from '../../hooks/useQuizPreview';
import styles from './ProductPreview.module.css';

export function BoardPreview({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`${styles.board} ${compact ? styles.compact : ''}`}>
      <div className={styles.boardCard}>
        <div className={styles.boardHeader}>
          <span>Understanding percentages</span>
          <BookOpen size={16} strokeWidth={1.5} aria-hidden="true" />
        </div>
        <div className={styles.boardBody}>
          <h3>What is 20% of 150?</h3>
          <p>A percentage is a part of a hundred. To find 20%, multiply by 20 and divide by 100.</p>
          <div className={styles.calculation}>150 × 20 ÷ 100 = 30</div>
          <p>
            So 20% of 150 is <strong>30</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}

export function TranscriptPreview() {
  return (
    <div className={styles.transcript} aria-label="Live transcripts preview">
      <div className={styles.previewBar}>
        <MessageSquare size={16} strokeWidth={1.5} aria-hidden="true" />
        <span>Live transcripts</span>
      </div>
      <div className={styles.messages}>
        <p>
          <span>You</span>Can you explain that more simply?
        </p>
        <p>
          <span>Learny Labs</span>Of course. Let’s take it one step at a time.
        </p>
      </div>
    </div>
  );
}

export function SimulationPreview() {
  const {
    sliderIndex,
    lengthValue,
    lengthClass,
    speedClass,
    handleSliderChange,
  } = useSimulationPreview();

  const cordClass = styles[lengthClass] || '';
  const animClass = styles[speedClass] || '';

  return (
    <div className={styles.simulation} aria-label="Interactive pendulum motion simulation">
      <div className={styles.previewBar}>
        <Activity size={16} strokeWidth={1.5} aria-hidden="true" />
        <span>Pendulum motion</span>
      </div>

      <div className={styles.simulationStage}>
        <div className={styles.pendulumPivot} />
        <div className={`${styles.pendulumArm} ${cordClass} ${animClass}`}>
          <div className={styles.pendulumLine} />
          <div className={styles.pendulumBob} />
        </div>
        <div className={styles.groundLine} />
      </div>

      <div className={styles.simulationControl}>
        <span>Length</span>
        <div className={styles.sliderWrapper}>
          <input
            type="range"
            min="0"
            max="3"
            step="1"
            value={sliderIndex}
            onChange={handleSliderChange}
            className={styles.rangeInput}
            aria-label="Adjust pendulum length"
          />
        </div>
        <strong>{lengthValue}</strong>
      </div>
    </div>
  );
}

export function QuizPreview() {
  const { question, options, selectedIndex, handleSelectOption } = useQuizPreview();

  return (
    <div className={styles.quiz} aria-label="Practice quiz preview">
      <div className={styles.previewBar}>
        <ListChecks size={16} strokeWidth={1.5} aria-hidden="true" />
        <span>Practice quiz</span>
      </div>
      <div className={styles.quizBody}>
        <p className={styles.quizQuestion}>{question}</p>
        <div className={styles.quizOptions}>
          {options.map((option, index) => {
            const isSelected = selectedIndex === index;
            return (
              <button
                key={option.letter}
                type="button"
                className={`${styles.quizOption} ${isSelected ? styles.quizOptionActive : ''}`}
                onClick={() => handleSelectOption(index)}
                aria-pressed={isSelected}
              >
                <span className={styles.optionLetter}>{option.letter}</span>
                <span>{option.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DiagramPreview() {
  return (
    <div className={styles.diagram} aria-label="Classroom diagram of the water cycle">
      <div className={styles.previewBar}>
        <GitBranch size={16} strokeWidth={1.5} aria-hidden="true" />
        <span>The water cycle</span>
      </div>
      <svg viewBox="0 0 520 230" role="img" aria-label="Water evaporates, condenses into clouds, and returns as rain">
        <defs>
          <marker id="diagram-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L7,3 z" fill="#6b6b66" />
          </marker>
        </defs>
        <path className={styles.diagramArrow} d="M116 164 C135 88 180 55 238 54" markerEnd="url(#diagram-arrow)" />
        <path className={styles.diagramArrow} d="M302 57 C367 67 410 100 423 149" markerEnd="url(#diagram-arrow)" />
        <path className={styles.diagramArrow} d="M386 184 C302 207 219 206 143 183" markerEnd="url(#diagram-arrow)" />
        <g className={styles.diagramNode}>
          <rect x="40" y="145" width="135" height="56" rx="12" />
          <text x="108" y="169" textAnchor="middle">
            Evaporation
          </text>
          <text className={styles.diagramDetail} x="108" y="188" textAnchor="middle">
            Water becomes vapor
          </text>
        </g>
        <g className={styles.diagramNode}>
          <rect x="193" y="28" width="140" height="56" rx="12" />
          <text x="263" y="52" textAnchor="middle">
            Condensation
          </text>
          <text className={styles.diagramDetail} x="263" y="71" textAnchor="middle">
            Clouds form
          </text>
        </g>
        <g className={styles.diagramNode}>
          <rect x="354" y="145" width="135" height="56" rx="12" />
          <text x="421" y="169" textAnchor="middle">
            Rain
          </text>
          <text className={styles.diagramDetail} x="421" y="188" textAnchor="middle">
            Water returns
          </text>
        </g>
      </svg>
    </div>
  );
}

export function MaterialsPreview() {
  return (
    <div className={styles.materials} aria-label="Upload study materials">
      <div className={styles.dropZone}>
        <UploadCloud size={24} strokeWidth={1.5} aria-hidden="true" />
        <p>Add your study materials</p>
        <span>Upload your notes or a document</span>
      </div>
      <div className={styles.file}>
        <FileText size={18} strokeWidth={1.5} aria-hidden="true" />
        <span>Study notes.pdf</span>
      </div>
    </div>
  );
}

export function ProductPreview() {
  return (
    <div className={styles.preview} aria-label="Preview of the Learny Labs classroom">
      <div className={styles.header}>
        <span>Classroom</span>
        <span>Percentages</span>
      </div>
      <BoardPreview />
      <div className={styles.conversation}>
        <Mic size={18} strokeWidth={1.5} aria-hidden="true" />
        <p>“How would I find 10% of the same number?”</p>
      </div>
      <p className={styles.caption}>A preview of the classroom board</p>
    </div>
  );
}
