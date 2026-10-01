import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Plus_Jakarta_Sans, Inter, Lexend, JetBrains_Mono, Newsreader, Playfair_Display, Fraunces, Syne } from 'next/font/google';
import './globals.css';
import 'katex/dist/katex.min.css';
import { AuthInitializer } from '@/core/auth/AuthInitializer';
import { AuthGuard } from '@/core/guards/AuthGuard/AuthGuard';
import { AppLayout } from '@/core/shared/components/AppLayout/AppLayout';
import { AlertContainer } from '@/core/shared/components/Alert/AlertContainer';
import { ConfirmDialog } from '@/core/shared/components/ConfirmDialog/ConfirmDialog';
import { JsonLd } from '@/core/seo/JsonLd';
import { GoogleAnalytics } from '@/core/analytics/GoogleAnalytics';
import { GoogleOAuthWrapper } from '@/features/auth/components/GoogleOAuthWrapper/GoogleOAuthWrapper';
import { CookieConsentContainer } from '@/core/shared/components/CookieConsentBanner/CookieConsentContainer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  preload: false,
});

const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  style: ['normal', 'italic'],
  preload: false,
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  preload: false,
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  preload: false,
});

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  display: 'swap',
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const viewport: Viewport = {
  themeColor: '#111827',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Learny Labs | #1 AI Tutor & Interactive Learning Platform',
    template: '%s | Learny Labs',
  },
  description:
    'The interactive AI voice tutor that helps students understand concepts deeply through step-by-step derivations, live simulations, and adaptive quizzes.',
  applicationName: 'Learny Labs',
  authors: [{ name: 'Learny Labs', url: siteUrl }],
  generator: 'Next.js',
  keywords: [
    'AI tutor',
    'AI education',
    'interactive AI learning canvas',
    'interactive AI tutor',
    'voice AI tutor',
    'study AI',
    'homework helper AI',
    'Socratic AI tutor',
    'AI learning platform',
    'math AI tutor',
    'science AI tutor',
    'STEM AI tutor',
    'adaptive learning AI',
    'StudyFetch alternative',
    'Khanmigo alternative',
    'exam prep AI',
    'college study AI',
    'high school AI tutor',
    'personalized learning AI',
    'AI step-by-step derivation tutor',
    'smart classroom AI',
    'ace every subject',
    'get better grades with AI',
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
    title: 'Learny Labs | #1 AI Tutor & Interactive Learning Platform',
    description:
      'The interactive AI voice tutor that helps students understand concepts deeply through step-by-step derivations, live simulations, and adaptive quizzes.',
    images: [
      {
        url: '/icon.png',
        width: 512,
        height: 512,
        alt: 'Learny Labs : AI Tutor & Interactive Learning Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Learny Labs | #1 AI Tutor & Interactive Learning Platform',
    description:
      'The interactive AI voice tutor that helps students understand concepts deeply through step-by-step derivations, live simulations, and adaptive quizzes.',
    images: ['/icon.png'],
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
      className={`${inter.variable} ${plusJakarta.variable} ${lexend.variable} ${jetbrainsMono.variable} ${newsreader.variable} ${playfair.variable} ${fraunces.variable} ${syne.variable}`}
    >
      <head>
        <JsonLd />
        <GoogleAnalytics />
      </head>
      <body className={inter.className}>
        <AlertContainer />
        <ConfirmDialog />
        <CookieConsentContainer />
        {isAdminSubdomain ? (
          children
        ) : (
          <GoogleOAuthWrapper>
            <AuthInitializer>
              <AuthGuard isWorkspaceSubdomain={isWorkspaceSubdomain}>
                <AppLayout isWorkspaceSubdomain={isWorkspaceSubdomain}>
                  {children}
                </AppLayout>
              </AuthGuard>
            </AuthInitializer>
          </GoogleOAuthWrapper>
        )}
      </body>
    </html>
  );
}
