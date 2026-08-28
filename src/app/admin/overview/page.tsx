import type { Metadata } from 'next';
import { AdminOverviewView } from '@/features/admin/views/AdminOverviewView/AdminOverviewView';

export const metadata: Metadata = {
  title: 'Overview • Admin Console • Learny Labs',
  description: 'Super Administrator Overview and Metrics',
};

export default function AdminOverviewPage() {
  return <AdminOverviewView />;
}
