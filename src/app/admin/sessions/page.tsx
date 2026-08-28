import type { Metadata } from 'next';
import { AdminSessionsView } from '@/features/admin/views/AdminSessionsView/AdminSessionsView';

export const metadata: Metadata = {
  title: 'Session Management • Admin Console • Learny Labs',
  description: 'Monitor learning sessions, token consumption, duration, and student mastery',
};

export default function AdminSessionsPage() {
  return <AdminSessionsView />;
}
