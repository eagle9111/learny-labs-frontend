import type { Metadata } from 'next';
import { AdminOrganizationsView } from '@/features/admin/views/AdminOrganizationsView/AdminOrganizationsView';

export const metadata: Metadata = {
  title: 'Organizations • Admin Console • Learny Labs',
  description: 'Manage institutional accounts, capacities, and approve pending registrations',
};

export default function AdminOrganizationsPage() {
  return <AdminOrganizationsView />;
}
