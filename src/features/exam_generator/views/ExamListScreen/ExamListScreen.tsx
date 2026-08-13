'use client';
import React from 'react';
import Link from 'next/link';
import { Plus, FileText } from 'lucide-react';
import { Loader } from '@/core/shared/components/Loader/Loader';
import { useExams } from '../../hooks/useExams';
import { ExamCard } from '../../components/ExamCard/ExamCard';
import styles from './ExamListScreen.module.css';

export const ExamListScreen: React.FC = () => {
  const { exams, isLoading, error, handleExamDeleted } = useExams();

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        {/* ElevenLabs Style Header */}
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <div className={styles.titleRow}>
              <h1 className={styles.title}>Exams</h1>
              {exams.length > 0 && (
                <span className={styles.countBadge}>{exams.length}</span>
              )}
            </div>
            <p className={styles.description}>
              Generate, manage, and export AI-crafted examinations.
            </p>
          </div>

          <Link href="/exams/generator" className={styles.createBtn}>
            <Plus size={16} />
            <span>Create Exam</span>
          </Link>
        </div>

        {/* Content */}
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '60px' }}>
            <Loader message="Loading exams..." />
          </div>
        ) : error ? (
          <div style={{ color: 'var(--color-error)', textAlign: 'center', marginTop: '40px' }}>{error}</div>
        ) : exams.length === 0 ? (
          <div className={styles.emptyState}>
            <FileText className={styles.emptyIcon} />
            <h2 className={styles.emptyTitle}>No Exams Generated Yet</h2>
            <p className={styles.emptyDesc}>
              Create your first AI exam with custom difficulty, curriculum standards, and reference materials.
            </p>
            <Link href="/exams/generator" className={styles.createBtn}>
              <Plus size={16} />
              <span>Create Exam Now</span>
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {exams.map(exam => (
              <ExamCard 
                key={exam.id} 
                exam={exam} 
                onDelete={handleExamDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
