import type { Metadata } from 'next';
import { RootLandingScreen } from '@/features/sessions_dashboard/views/RootLandingScreen/RootLandingScreen';

export const metadata: Metadata = {
  title: 'Student Workspace & Learning Dashboard',
  description:
    'Access your personal AI tutoring workspace, launch interactive blackboard classrooms, and monitor your learning trajectory on Learny Labs.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SessionsIndexPage() {
  return <RootLandingScreen />;
}
