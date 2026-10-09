import type { Metadata } from 'next';
import { AdminPromoCodesView } from '@/features/admin/views/AdminPromoCodesView/AdminPromoCodesView';

export const metadata: Metadata = {
  title: 'Promo Codes Management | Super Admin',
  description: 'Create, monitor, and manage promotional codes and credit grants across Learny Labs.',
};

export default function AdminPromoCodesPage() {
  return <AdminPromoCodesView />;
}
