'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { ExamDetailsScreen } from '@/features/exam_generator/views/ExamDetailsScreen/ExamDetailsScreen';

export default function ExamDetailsPage() {
  const params = useParams();
  
  const examId = typeof params.examId === 'string' ? params.examId : Array.isArray(params.examId) ? params.examId[0] : '';

  return <ExamDetailsScreen examId={examId} />;
}
