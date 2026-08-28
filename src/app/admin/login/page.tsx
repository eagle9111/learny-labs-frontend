import type { Metadata } from 'next';
import { AdminLoginView } from '@/features/admin/views/AdminLoginView/AdminLoginView';

export const metadata: Metadata = {
  title: 'Admin Authentication • Learny Labs',
  description: 'Sign in to Learny Labs Super Administrator Console',
};

export default function AdminLoginPage() {
  return <AdminLoginView />;
}
