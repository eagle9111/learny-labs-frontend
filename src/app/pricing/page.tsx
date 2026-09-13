import type { Metadata } from 'next';
import { PricingPageView } from '@/features/landing/views/PricingPageView/PricingPageView';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Pricing — Flexible Study Credit Packs | Learny Labs',
  description:
    'Transparent, pay-as-you-go study credits for real-time Socratic voice tutoring and adaptive practice quizzes. Pay only for what you use.',
  alternates: {
    canonical: `${siteUrl}/pricing`,
  },
  openGraph: {
    title: 'Pricing — Flexible Study Credit Packs | Learny Labs',
    description:
      'Transparent, pay-as-you-go study credits for real-time Socratic voice tutoring and adaptive practice quizzes. Pay only for what you use.',
    url: `${siteUrl}/pricing`,
    type: 'website',
  },
};

export default function PricingPage() {
  return <PricingPageView />;
}
