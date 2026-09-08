import { StudentAnalyticsScreen } from '@/features/organization/views/StudentAnalyticsScreen/StudentAnalyticsScreen';
import { StudentAnalyticsSkeleton } from '@/features/organization/components/skeletons/StudentAnalyticsSkeleton/StudentAnalyticsSkeleton';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Student Analytics | Learny Labs',
  description: 'Real-time student mastery diagnostics, study duration, and curriculum analytics.',
};

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<StudentAnalyticsSkeleton />}>
      <StudentAnalyticsScreen />
    </Suspense>
  );
}
