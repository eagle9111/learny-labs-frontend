import { ManageUsersScreen } from '@/features/organization/views/ManageUsersScreen/ManageUsersScreen';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Manage Users & Institutional Roster',
  description: 'Manage institutional student accounts, capacity limits, and permissions.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ManageUsersPage() {
  return <ManageUsersScreen />;
}
