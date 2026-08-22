import { use } from 'react';
import { QuizPlayerView } from '@/features/project_details/views/QuizPlayerView/QuizPlayerView';

export default function QuizPlayerPage({
  params,
}: {
  params: Promise<{ id: string; quizId: string }>;
}) {
  const { id, quizId } = use(params);
  return <QuizPlayerView projectId={id} quizId={quizId} />;
}
