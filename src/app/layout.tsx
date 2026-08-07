import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import 'katex/dist/katex.min.css';
import { AuthInitializer } from '@/core/auth/AuthInitializer';
import { AuthGuard } from '@/core/guards/AuthGuard/AuthGuard';
import { AppLayout } from '@/core/shared/components/AppLayout/AppLayout';
import { GoogleProvider } from '@/core/auth/GoogleProvider';

import { AlertContainer } from '@/core/shared/components/Alert/AlertContainer';
import { ConfirmDialog } from '@/core/shared/components/ConfirmDialog/ConfirmDialog';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Learny Labs',
  description: 'Smart Blackboard Tutor',
  icons: {
    icon: '/icon.png',
    shortcut: '/favicon.ico',
    apple: '/icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className={outfit.className}>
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
