import { Metadata } from 'next';
import { AdminPricingView } from '@/features/admin/views/AdminPricingView/AdminPricingView';

export const metadata: Metadata = {
  title: 'Pricing Management | Learny Labs Admin',
  description: 'Manage pricing plans, credits, and promotional sales for Learny Labs.',
};

export default function AdminPricesPage() {
  return <AdminPricingView />;
}
