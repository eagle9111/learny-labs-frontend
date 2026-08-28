import { ManageUsersScreen } from '@/features/organization/views/ManageUsersScreen/ManageUsersScreen';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Manage Users | Learny Labs',
  description: 'Manage institutional student accounts, capacity limits, and permissions.',
};

export default function ManageUsersPage() {
  return <ManageUsersScreen />;
}
