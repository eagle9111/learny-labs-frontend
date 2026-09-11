import type { Metadata } from 'next';
import React, { ReactNode } from 'react';
import { AdminAuthGuard } from '@/features/admin/components/AdminAuthGuard/AdminAuthGuard';
import { AdminLayout } from '@/features/admin/components/AdminLayout/AdminLayout';

export const metadata: Metadata = {
  title: 'Super Admin Console',
  description: 'Super Administrator Management Console for Learny Labs.',
  robots: {
    index: false,
    follow: false,
  },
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
