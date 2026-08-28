import type { Metadata } from 'next';
import React, { ReactNode } from 'react';
import { AdminAuthGuard } from '@/features/admin/components/AdminAuthGuard/AdminAuthGuard';
import { AdminLayout } from '@/features/admin/components/AdminLayout/AdminLayout';

export const metadata: Metadata = {
  title: 'Admin Console • Learny Labs',
  description: 'Super Administrator Management Console',
};

export default function RootAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AdminAuthGuard>
      <AdminLayout>{children}</AdminLayout>
    </AdminAuthGuard>
  );
}
