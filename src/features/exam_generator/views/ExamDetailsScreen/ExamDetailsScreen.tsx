'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Download } from 'lucide-react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { Loader } from '@/core/shared/components/Loader/Loader';
import { useExamDetails } from '../../hooks/useExamDetails';
import { ExamPdfDocument } from '../../components/ExamPdfDocument/ExamPdfDocument';
import styles from './ExamDetailsScreen.module.css';

interface ExamDetailsScreenProps {
  examId: string;
}

export const ExamDetailsScreen: React.FC<ExamDetailsScreenProps> = ({ examId }) => {
  const { exam, isLoading, error } = useExamDetails(examId);

  if (isLoading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <Loader message="Rendering exam PDF..." />
    </div>
  );
  if (error) return <div style={{ padding: 32, color: 'var(--color-error)' }}>{error}</div>;
  if (!exam) return <div style={{ padding: 32, color: 'var(--color-text-primary)' }}>Exam not found.</div>;

  return (
    <div className={styles.container}>
      {/* Top Action Bar */}
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <Link href="/exams" className={styles.backBtn}>
            <ArrowLeft size={16} />
            <span>Back to Exams</span>
          </Link>
          <h1 className={styles.title}>{exam.prompt || exam.subject || 'Generated Exam PDF'}</h1>
        </div>
        
        <div className={styles.actions}>
          {/* @ts-ignore */}
          <PDFDownloadLink
            document={<ExamPdfDocument exam={exam} />}
            fileName={`exam-${exam.id}.pdf`}
            className={styles.downloadBtn}
          >
            {/* @ts-ignore */}
            {({ loading }) => (
              <>
                <Download size={16} />
                <span>{loading ? 'Preparing...' : 'Download PDF'}</span>
              </>
            )}
          </PDFDownloadLink>
        </div>
      </div>

      {/* Pure PDF View */}
      <div className={styles.pdfWrapper}>
        {/* @ts-ignore - react-pdf client component */}
        <PDFViewer className={styles.pdfViewer} showToolbar={true}>
          <ExamPdfDocument exam={exam} />
        </PDFViewer>
      </div>
    </div>
  );
};
