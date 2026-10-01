import { Metadata } from 'next';
import { AdminTransactionsView } from '@/features/admin/views/AdminTransactionsView/AdminTransactionsView';

export const metadata: Metadata = {
  title: 'Billing & Transactions | Learny Labs Admin',
  description: 'Financial ledger, payment transactions audit, earnings, and user credit operations for Learny Labs.',
};

export default function AdminTransactionsPage() {
  return <AdminTransactionsView />;
}
