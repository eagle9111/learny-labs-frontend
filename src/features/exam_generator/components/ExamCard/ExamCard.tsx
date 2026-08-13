'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { Trash2, ArrowUpRight } from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import { Exam, deleteExam } from '@/core/services/exam.service';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { showAlert } from '@/core/shared/alert';
import { ExamPdfDocument } from '../ExamPdfDocument/ExamPdfDocument';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import styles from './ExamCard.module.css';

interface ExamCardProps {
  exam: Exam;
  onDelete: (examId: string) => void;
}

export const ExamCard: React.FC<ExamCardProps> = ({ exam, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpeningPdf, setIsOpeningPdf] = useState(false);
  const confirm = useConfirmDialogStore((state) => state.confirm);

  const openPdfInNewTab = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (exam.status !== 'COMPLETED' || isOpeningPdf) return;

    setIsOpeningPdf(true);
    try {
      // @ts-ignore - react-pdf client component
      const blob = await pdf(<ExamPdfDocument exam={exam} />).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err) {
      console.error('Failed to generate PDF blob:', err);
      showAlert.error('Failed to open PDF.');
    } finally {
      setIsOpeningPdf(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const isConfirmed = await confirm({
      title: 'Delete Exam',
      message: `Are you sure you want to delete "${exam.prompt || exam.subject || 'this exam'}"? This action cannot be undone.`,
      confirmText: 'Delete Exam',
      cancelText: 'Cancel',
      isDestructive: true,
    });

    if (isConfirmed) {
      setIsDeleting(true);
      try {
        await deleteExam(exam.id);
        onDelete(exam.id);
        showAlert.success('Exam deleted successfully.');
      } catch (err) {
        console.error('Failed to delete exam', err);
        showAlert.error('Failed to delete exam. Please try again.');
        setIsDeleting(false);
      }
    }
  };

  const formattedDate = new Date(exam.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className={styles.card} onClick={openPdfInNewTab}>
      <div className={styles.cardHeader}>
        <div className={styles.logoIcon}>
          <Image src={learnyLabsLogo} alt="Learny Labs" width={22} height={22} priority />
        </div>

        <div className={styles.titleMeta}>
          <h3 className={styles.title}>{exam.prompt || exam.subject || 'Untitled Exam'}</h3>

          <div className={styles.metaRow}>
            {exam.subject && <span>{exam.subject}</span>}
            {exam.subject && <span className={styles.metaDot}>•</span>}
            {exam.grade_level && <span>{exam.grade_level}</span>}
            {exam.grade_level && <span className={styles.metaDot}>•</span>}
            {exam.difficulty && <span>{exam.difficulty}</span>}
            {exam.difficulty && <span className={styles.metaDot}>•</span>}
            <span>{exam.number_of_questions} Questions</span>
          </div>
        </div>
      </div>

      <div className={styles.cardFooter}>
        <span className={styles.dateText}>{formattedDate}</span>

        <div className={styles.footerActions}>
          <button 
            type="button"
            className={styles.deleteBtn} 
            onClick={handleDelete}
            disabled={isDeleting}
            title="Delete Exam"
          >
            <Trash2 size={15} />
          </button>

          {exam.status === 'COMPLETED' && (
            <button 
              type="button"
              className={styles.viewBtn}
              onClick={openPdfInNewTab}
              disabled={isOpeningPdf}
            >
              <span>{isOpeningPdf ? 'Opening...' : 'View PDF'}</span>
              <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
