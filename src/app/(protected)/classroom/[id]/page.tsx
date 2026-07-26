import { ClassroomScreen } from '@/features/classroom/views/ClassroomScreen/ClassroomScreen';

export default async function ClassroomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClassroomScreen sessionId={id} />;
}

