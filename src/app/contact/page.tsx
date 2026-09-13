import type { Metadata } from 'next';
import { ContactPageView } from '@/features/landing/views/ContactPageView/ContactPageView';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Contact & Support — Get Help from Learny Labs',
  description:
    'Have questions about Learny Labs? Reach out directly for technical support, feature requests, or feedback on the Socratic AI tutoring engine.',
  alternates: {
    canonical: `${siteUrl}/contact`,
  },
  openGraph: {
    title: 'Contact & Support | Learny Labs',
    description:
      'Have questions about Learny Labs? Reach out directly for technical support, feature requests, or feedback.',
    url: `${siteUrl}/contact`,
    type: 'website',
  },
};

export default function ContactPage() {
  return <ContactPageView />;
}
