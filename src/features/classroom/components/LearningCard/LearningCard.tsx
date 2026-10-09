import { LearningCardData, LearningCardType, parseLearningCard } from '../../services/learning-card.service';
import styles from './LearningCard.module.css';
export function LearningCard({ type, data }: { type: LearningCardType; data: LearningCardData }) {
  return <div className={`${styles.card} ${styles[type]}`}>
    <h3 className={styles.title}>{data.title}</h3>
    <ol className={styles.entries}>
      {data.entries.map((entry, index) => <li key={`${entry.label}-${index}`} className={styles.entry}>
        {type === 'steps' && <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>}
        <div><p className={styles.label}>{entry.label}</p><p className={styles.detail}>{entry.detail}</p></div>
      </li>)}
    </ol>
  </div>;
}
export function LearningCardRenderer({ type, content }: { type: LearningCardType; content: string }) {
  const data = parseLearningCard(content);
  return data ? <LearningCard type={type} data={data} /> : <p role="status">This learning card could not be displayed. Ask your tutor to redraw it.</p>;
}
