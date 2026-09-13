import type { Metadata } from 'next';
import { LandingPageView } from '@/features/landing/views/LandingPageView/LandingPageView';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: {
    absolute: 'Learny Labs | #1 AI Tutor & Smart Blackboard Learning Platform',
  },
  description:
    'Master STEM, physics, and math with an interactive AI voice tutor and smart blackboard. Learn step-by-step with real-time Socratic explanations.',
  keywords: [
    'AI voice tutor',
    'smart blackboard AI',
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
    title: 'Learny Labs | #1 AI Tutor & Smart Blackboard Learning Platform',
    description:
      'Master any subject 1-on-1 with an AI tutor that talks, writes, simulates, and draws on a smart interactive whiteboard.',
    url: siteUrl,
    siteName: 'Learny Labs',
    images: [
      {
        url: `${siteUrl}/images/hero-visual.png`,
        width: 1200,
        height: 630,
        alt: 'Learny Labs AI Tutor with Smart Interactive Blackboard',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Learny Labs | #1 AI Tutor & Smart Blackboard Learning Platform',
    description:
      'Master any subject 1-on-1 with an AI tutor that talks, writes, simulates, and draws on a smart interactive whiteboard.',
    images: [`${siteUrl}/images/hero-visual.png`],
  },
};

export default function Home() {
  return <LandingPageView />;
}
