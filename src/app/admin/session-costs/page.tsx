import type { Metadata } from 'next';
import { AdminEconomicsView } from '@/features/admin/views/AdminEconomicsView/AdminEconomicsView';

export const metadata: Metadata = {
  title: 'Session Unit Economics & Costs • Admin Console • Learny Labs',
  description: 'Evaluate real-time LLM token costs, margins, and session profitability against benchmark rates',
};

export default function AdminSessionCostsPage() {
  return <AdminEconomicsView />;
}
