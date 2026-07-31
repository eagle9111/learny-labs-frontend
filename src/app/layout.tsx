import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthInitializer } from '@/core/auth/AuthInitializer';
import { AuthGuard } from '@/core/guards/AuthGuard/AuthGuard';
import { AppLayout } from '@/core/shared/components/AppLayout/AppLayout';
import { GoogleProvider } from '@/core/auth/GoogleProvider';

import { AlertContainer } from '@/core/shared/components/Alert/AlertContainer';

import { ConfirmDialog } from '@/core/shared/components/ConfirmDialog/ConfirmDialog';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Learny Labs',
  description: 'Smart Blackboard Tutor',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AlertContainer />
        <ConfirmDialog />
        <AuthInitializer>
          <GoogleProvider>
            <AuthGuard>
              <AppLayout>
                {children}
              </AppLayout>
            </AuthGuard>
          </GoogleProvider>
        </AuthInitializer>
      </body>
    </html>
  );
}
