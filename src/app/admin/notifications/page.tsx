import type { Metadata } from 'next';
import { AdminNotificationsView } from '@/features/admin/views/AdminNotificationsView/AdminNotificationsView';

export const metadata: Metadata = {
  title: 'Notifications & Requests • Admin Console • Learny Labs',
  description: 'Manage institutional capacity requests, support inquiries, and send official replies',
};

export default function AdminNotificationsPage() {
  return <AdminNotificationsView />;
}
