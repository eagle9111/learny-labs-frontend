import type { Metadata } from 'next';
import { AdminUserRatesView } from '@/features/admin/views/AdminUserRatesView/AdminUserRatesView';

export const metadata: Metadata = {
  title: 'User Rates & Reviews • Admin Console • Learny Labs',
  description: 'Super Administrator view of user ratings and reviews',
};

export default function AdminUserRatesPage() {
  return <AdminUserRatesView />;
}
