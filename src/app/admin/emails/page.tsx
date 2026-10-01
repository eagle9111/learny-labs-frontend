import { Metadata } from 'next';
import { AdminEmailsView } from '@/features/admin/views/AdminEmailsView/AdminEmailsView';

export const metadata: Metadata = {
  title: 'Executive Email Dispatcher | Learny Labs Admin',
  description: 'Professional email composer with prewritten greetings, endings, action links, badges, and live responsive preview.',
};

export default function AdminEmailsPage() {
  return <AdminEmailsView />;
}
