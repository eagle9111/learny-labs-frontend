import type { Metadata } from 'next';
import { ProjectDashboardView } from '@/features/project_details/views/ProjectDashboardView/ProjectDashboardView';

export const metadata: Metadata = {
  title: 'Session Overview & Knowledge Graph',
  description:
    'Review session transcripts, study flashcards, masteries, misconceptions, and comprehensive pedagogical progress reports.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProjectDashboardPage() {
  return <ProjectDashboardView />;
}
