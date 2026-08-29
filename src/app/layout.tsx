import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Plus_Jakarta_Sans, Inter, Lexend, JetBrains_Mono, Newsreader, Playfair_Display, Fraunces, Syne } from 'next/font/google';
import './globals.css';
import 'katex/dist/katex.min.css';
import { AuthInitializer } from '@/core/auth/AuthInitializer';
import { AuthGuard } from '@/core/guards/AuthGuard/AuthGuard';
import { AppLayout } from '@/core/shared/components/AppLayout/AppLayout';
import { AlertContainer } from '@/core/shared/components/Alert/AlertContainer';
import { ConfirmDialog } from '@/core/shared/components/ConfirmDialog/ConfirmDialog';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  style: ['normal', 'italic'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const isAdminSubdomain = host.startsWith('admin.') || host.startsWith('admin:');

  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${lexend.variable} ${jetbrainsMono.variable} ${newsreader.variable} ${playfair.variable} ${fraunces.variable} ${syne.variable}`}
    >
      <body className={inter.className}>
        <AlertContainer />
        <ConfirmDialog />
        {isAdminSubdomain ? (
          children
        ) : (
          <AuthInitializer>
            <AuthGuard>
              <AppLayout>
                {children}
              </AppLayout>
            </AuthGuard>
          </AuthInitializer>
        )}
      </body>
    </html>
  );
}
