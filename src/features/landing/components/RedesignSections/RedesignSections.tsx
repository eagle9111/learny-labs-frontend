import Link from 'next/link';
import { ArrowRight, Atom, Check, FileText, GitBranch, Headphones, ListChecks, MessageCircle, Minus, PenLine } from 'lucide-react';
import { DiagramPreview, MaterialsPreview, QuizPreview, SimulationPreview, TranscriptPreview } from '../ProductPreview/ProductPreview';
import styles from './RedesignSections.module.css';

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className={`${styles.section} ${styles.warm}`}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <h2>Start with what you want to learn</h2>
          <p>Choose a topic or bring your own material. Your tutor will help you work through it.</p>
        </div>
        <div className={styles.steps}>
          <article>
            <MessageCircle strokeWidth={1.5} size={28} />
            <h3>Ask your question</h3>
            <p>Tell your tutor what you want to understand. You can speak or type.</p>
          </article>
          <article>
            <PenLine strokeWidth={1.5} size={28} />
            <h3>Follow the explanation</h3>
            <p>Listen to your tutor and see the steps on the classroom board.</p>
          </article>
          <article>
            <ListChecks strokeWidth={1.5} size={28} />
            <h3>Check what you have learned</h3>
            <p>Try a quiz, ask another question, or return to your notes later.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className={`${styles.section} ${styles.featuresSection}`}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <h2>Everything you need for a lesson</h2>
          <p>Talk to your tutor, use the board, and keep your work together in your learning project.</p>
        </div>

        {/* 12-Column Balanced Bento Grid (Apple-style clean cards) */}
        <div className={styles.bento}>
          {/* Row 1 - Col 1 (Span 7): Interactive Simulation Showcase */}
          <article className={`${styles.tile} ${styles.tileSimulation}`}>
            <div className={styles.visual}>
              <SimulationPreview />
            </div>
            <div>
              <Atom size={20} strokeWidth={1.5} />
              <h3>Explore interactive simulations</h3>
              <p>Change the controls and see how a system behaves inside the classroom.</p>
            </div>
          </article>

          {/* Row 1 - Col 2 (Span 5): Voice & Live Transcripts */}
          <article className={`${styles.tile} ${styles.tileTranscript}`}>
            <div className={styles.visual}>
              <TranscriptPreview />
            </div>
            <div>
              <Headphones size={20} strokeWidth={1.5} />
              <h3>Have a conversation with your tutor</h3>
              <p>Ask questions out loud or type them. The transcript keeps the conversation easy to follow.</p>
            </div>
          </article>

          {/* Row 2 - Col 1 (Span 4): Concept Diagrams */}
          <article className={`${styles.tile} ${styles.tileDiagram}`}>
            <div className={styles.visual}>
              <DiagramPreview />
            </div>
            <div>
              <GitBranch size={20} strokeWidth={1.5} />
              <h3>Make connections with diagrams</h3>
              <p>Your tutor can turn an explanation into a diagram that shows how each idea connects.</p>
            </div>
          </article>

          {/* Row 2 - Col 2 (Span 4): Interactive Practice Quizzes */}
          <article className={`${styles.tile} ${styles.tileQuiz}`}>
            <div className={styles.visual}>
              <QuizPreview />
            </div>
            <div>
              <ListChecks size={20} strokeWidth={1.5} />
              <h3>Practice with quizzes</h3>
              <p>Create quizzes in your project and review your answers when you finish.</p>
            </div>
          </article>

          {/* Row 2 - Col 3 (Span 4): Study Materials */}
          <article className={`${styles.tile} ${styles.tileMaterials}`}>
            <div className={styles.visual}>
              <MaterialsPreview />
            </div>
            <div>
              <FileText size={20} strokeWidth={1.5} />
              <h3>Learn from your own materials</h3>
              <p>Add your notes or documents to your project and use them during a lesson.</p>
            </div>
          </article>
        </div>

        <p className={styles.previewNote}>
          These previews use example content to show the classroom, transcripts, quizzes, and upload area.
        </p>
      </div>
    </section>
  );
}

const COMPARISON_ROWS = [
  {
    label: 'How you learn',
    textAnswer: 'You read one block of text',
    learnyLabs: 'You talk with your tutor and ask more questions',
  },
  {
    label: 'How ideas are shown',
    textAnswer: 'Everything stays in the reply',
    learnyLabs: 'Explanations, calculations, and diagrams appear on the board',
  },
  {
    label: 'Your study materials',
    textAnswer: 'You copy parts into the chat',
    learnyLabs: 'You add your notes or documents to the learning project',
  },
  {
    label: 'What happens next',
    textAnswer: 'The answer ends there',
    learnyLabs: 'You can continue the lesson or check your understanding with a quiz',
  },
] as const;

export function ComparisonSection() {
  return (
    <section className={`${styles.section} ${styles.warm} ${styles.comparisonSection}`}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <h2>More than a text answer</h2>
          <p>Learny Labs gives you a lesson you can take part in, with the tools already available in the classroom.</p>
        </div>
        <div className={styles.comparison} role="table" aria-label="Text answers compared with Learny Labs">
          <div className={`${styles.comparisonRow} ${styles.comparisonHeader}`} role="row">
            <span role="columnheader">The difference</span>
            <span role="columnheader">A text answer</span>
            <span role="columnheader">Learny Labs</span>
          </div>
          {COMPARISON_ROWS.map((row) => (
            <div className={styles.comparisonRow} role="row" key={row.label}>
              <strong role="rowheader">{row.label}</strong>
              <span role="cell" data-label="A text answer">
                <Minus size={17} aria-hidden="true" />
                {row.textAnswer}
              </span>
              <span role="cell" data-label="Learny Labs">
                <Check size={17} aria-hidden="true" />
                {row.learnyLabs}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className={`${styles.section} ${styles.dark} ${styles.final}`}>
      <div className={styles.container}>
        <h2>What would you like to learn?</h2>
        <p>Create a project and start a lesson with your tutor.</p>
        <Link href="/login?mode=register" className={styles.cta} data-landing-action="final">
          Get started <ArrowRight size={18} />
        </Link>
        <div className={styles.policies}>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/refund">Refund policy</Link>
        </div>
      </div>
    </section>
  );
}
