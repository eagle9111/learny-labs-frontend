import { Metadata } from 'next';
import { OrgNotificationsView } from '@/features/organization/views/OrgNotificationsView/OrgNotificationsView';

export const metadata: Metadata = {
  title: 'Inbox | Learny Labs',
  description: 'View sent messages and received admin replies.',
};

export default function NotificationsPage() {
  return <OrgNotificationsView />;
}
