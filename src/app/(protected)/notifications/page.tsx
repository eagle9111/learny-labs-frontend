import { Metadata } from 'next';
import { OrgNotificationsView } from '@/features/organization/views/OrgNotificationsView/OrgNotificationsView';

export const metadata: Metadata = {
  title: 'Notifications & Priority Inbox',
  description: 'View sent messages, pedagogical alerts, and platform announcements.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotificationsPage() {
  return <OrgNotificationsView />;
}
