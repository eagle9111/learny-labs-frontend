import type { Metadata } from 'next';
import { LandingPageView } from '@/features/landing/views/LandingPageView/LandingPageView';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: {
    absolute: 'Learny Labs | #1 AI Tutor & Interactive Learning Platform',
  },
  description:
    'Master STEM, physics, and math with an interactive AI voice tutor. Learn step-by-step with real-time Socratic explanations and live simulations.',
  keywords: [
    'AI voice tutor',
    'interactive AI learning platform',
    'interactive physics simulation',
    'Socratic AI tutoring',
    'adaptive learning platform',
    'real-time AI classroom',
    'STEM homework helper',
    'visual math derivations',
    'Khanmigo alternative',
    'StudyFetch alternative',
    'college physics AI',
    'exam mastery platform',
  ],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: 'Learny Labs | #1 AI Tutor & Interactive Learning Platform',
    description:
      'Master any subject 1-on-1 with an AI tutor that talks, explains step-by-step, simulates interactive scenarios, and adapts to how you think.',
    url: siteUrl,
    siteName: 'Learny Labs',
    images: [
      {
        url: `${siteUrl}/images/hero-visual.png`,
        width: 1200,
        height: 630,
        alt: 'Learny Labs AI Tutor with Interactive Learning Canvas',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Learny Labs | #1 AI Tutor & Interactive Learning Platform',
    description:
      'Master any subject 1-on-1 with an AI tutor that talks, explains step-by-step, simulates interactive scenarios, and adapts to how you think.',
    images: [`${siteUrl}/images/hero-visual.png`],
  },
};

export default function Home() {
  return <LandingPageView />;
}
