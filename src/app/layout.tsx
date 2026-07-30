import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from '@/core/auth/AuthProvider';
import { AuthGuard } from '@/core/guards/AuthGuard/AuthGuard';
import { AppLayout } from '@/core/shared/components/AppLayout/AppLayout';

import { AlertContainer } from '@/core/shared/components/Alert/AlertContainer';

import { ConfirmDialogProvider } from '@/core/contexts/ConfirmDialogContext';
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
        <ConfirmDialogProvider>
          <ConfirmDialog />
          <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}>
            <AuthProvider>
              <AuthGuard>
                <AppLayout>
                  {children}
                </AppLayout>
              </AuthGuard>
            </AuthProvider>
          </GoogleOAuthProvider>
        </ConfirmDialogProvider>
      </body>
    </html>
  );
}
