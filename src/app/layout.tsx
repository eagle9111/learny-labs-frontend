import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import 'katex/dist/katex.min.css';
import { AuthInitializer } from '@/core/auth/AuthInitializer';
import { AuthGuard } from '@/core/guards/AuthGuard/AuthGuard';
import { SiteLayout } from '@/core/shared/components/SiteLayout/SiteLayout';
import { AlertContainer } from '@/core/shared/components/Alert/AlertContainer';
import { ConfirmDialog } from '@/core/shared/components/ConfirmDialog/ConfirmDialog';
import { JsonLd } from '@/core/seo/JsonLd';
import { GoogleAnalytics } from '@/core/analytics/GoogleAnalytics';
import { CookieConsentContainer } from '@/core/shared/components/CookieConsentBanner/CookieConsentContainer';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap', preload: false });

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Learny Labs | Learn Anything with a Voice AI Tutor',
    template: '%s | Learny Labs',
  },
  description:
    'The personal AI voice tutor that teaches anything you want to learn through interactive dialogue, live board visuals, and step by step guidance.',
  applicationName: 'Learny Labs',
  authors: [{ name: 'Learny Labs', url: siteUrl }],
  generator: 'Next.js',
  keywords: [
    'AI tutor',
    'voice AI tutor',
    'interactive learning',
    'personal tutor',
    'adaptive learning AI',
    'conversational learning',
    'exam prep AI',
    'personalized learning AI',
    'live board learning',
    'study AI',
  ],
  referrer: 'origin-when-cross-origin',
  creator: 'Learny Labs',
  publisher: 'Learny Labs',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Learny Labs',
    title: 'Learny Labs | Learn Anything with a Voice AI Tutor',
    description:
      'The personal AI voice tutor that teaches anything you want to learn through interactive dialogue, live board visuals, and step by step guidance.',
    images: [
      {
        url: '/images/learning-board-og.png',
        width: 1200,
        height: 630,
        alt: 'Learny Labs : Learn Anything with a Voice AI Tutor',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Learny Labs | Learn Anything with a Voice AI Tutor',
    description:
      'The personal AI voice tutor that teaches anything you want to learn through interactive dialogue, live board visuals, and step by step guidance.',
    images: ['/images/learning-board-og.png'],
    creator: '@learnylabs',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.png?v=3', type: 'image/png' },
      { url: '/favicon-32x32.png?v=3', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png?v=3', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.ico?v=3' },
    ],
    shortcut: '/favicon.png?v=3',
    apple: [
      { url: '/apple-touch-icon.png?v=3', sizes: '180x180', type: 'image/png' },
    ],
  },
  category: 'education',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const isAdminSubdomain = host.startsWith('admin.') || host.startsWith('admin:');
  const isWorkspaceSubdomain = host.startsWith('workspace.') || host.startsWith('workspace:');

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <head>
        <JsonLd />
        <GoogleAnalytics />
      </head>
      <body className={geist.className}>
        <AlertContainer />
        <ConfirmDialog />
        <CookieConsentContainer />
        {isAdminSubdomain ? (
          children
        ) : (
            <AuthInitializer>
              <AuthGuard isWorkspaceSubdomain={isWorkspaceSubdomain}>
                <SiteLayout isWorkspaceSubdomain={isWorkspaceSubdomain}>
                  {children}
                </SiteLayout>
              </AuthGuard>
            </AuthInitializer>
        )}
      </body>
    </html>
  );
}
