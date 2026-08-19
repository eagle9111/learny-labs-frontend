import { QuizPlayerView } from '@/features/project_details/views/QuizPlayerView/QuizPlayerView';

export default async function QuizPlayerPage({
  params,
}: {
  params: Promise<{ id: string; quizId: string }>;
}) {
  const { id, quizId } = await params;
  return <QuizPlayerView projectId={id} quizId={quizId} />;
}
