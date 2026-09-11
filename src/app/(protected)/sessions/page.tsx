import type { Metadata } from 'next';
import { RootLandingScreen } from '@/features/sessions_dashboard/views/RootLandingScreen/RootLandingScreen';

export const metadata: Metadata = {
  title: 'My Learning Dashboard & Study Sessions',
  description:
    'Access your active AI tutoring sessions, manage curriculum subjects, and monitor your personal learning trajectory on Learny Labs.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SessionsIndexPage() {
  return <RootLandingScreen />;
}
