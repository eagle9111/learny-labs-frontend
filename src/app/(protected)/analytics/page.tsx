import { StudentAnalyticsScreen } from '@/features/organization/views/StudentAnalyticsScreen/StudentAnalyticsScreen';
import { StudentAnalyticsSkeleton } from '@/features/organization/components/skeletons/StudentAnalyticsSkeleton/StudentAnalyticsSkeleton';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Student Analytics & Performance Diagnostics',
  description: 'Real-time student mastery diagnostics, study velocity, and curriculum analytics.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<StudentAnalyticsSkeleton />}>
      <StudentAnalyticsScreen />
    </Suspense>
  );
}
