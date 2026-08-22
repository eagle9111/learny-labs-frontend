import { use } from 'react';
import { HardcoreQuizPlayerView } from '@/features/project_details/views/HardcoreQuizPlayerView/HardcoreQuizPlayerView';

export default function HardcoreQuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ quizzes?: string; sessions?: string }>;
}) {
  const { id } = use(params);
  const resolvedSearchParams = searchParams ? use(searchParams) : undefined;
  const quizzesParam = resolvedSearchParams?.quizzes;
  const quizIds = quizzesParam ? quizzesParam.split(',').filter(Boolean) : undefined;
  const sessionsParam = resolvedSearchParams?.sessions;
  const sessionIds = sessionsParam ? sessionsParam.split(',').filter(Boolean) : undefined;

  return <HardcoreQuizPlayerView projectId={id} quizIds={quizIds} sessionIds={sessionIds} maxQuestions={50} />;
}
