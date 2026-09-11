import type { Metadata } from 'next';
import { ClassroomScreen } from '@/features/classroom/views/ClassroomScreen/ClassroomScreen';

export const metadata: Metadata = {
  title: 'Live AI Classroom & Interactive Blackboard',
  description:
    'Real-time voice tutoring, dynamic visual derivations, simulation runs, and adaptive quizzes with your personal AI tutor.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ClassroomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClassroomScreen sessionId={id} />;
}
