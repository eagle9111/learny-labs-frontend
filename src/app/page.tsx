import type { Metadata } from 'next';
import { LandingPageView } from '@/features/landing/views/LandingPageView/LandingPageView';
const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';
const title = 'Learny Labs | Learn Anything with a Voice AI Tutor';
const description = 'Learn with your own AI tutor. Ask questions, follow the explanation on the classroom board, and bring your own study materials.';
export const metadata: Metadata = {
  title: { absolute: title }, description,
  keywords: ['AI tutor', 'learn anything', 'voice tutor', 'interactive learning board', 'study with your own documents'],
  alternates: { canonical: siteUrl },
  openGraph: { title, description, url: siteUrl, siteName: 'Learny Labs', type: 'website', images: [{ url: '/images/learning-board-og.png', width: 1200, height: 630, alt: 'Learny Labs classroom board' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/images/learning-board-og.png'] },
};
export default function Home() { return <LandingPageView />; }
