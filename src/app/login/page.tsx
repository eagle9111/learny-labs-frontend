import type { Metadata } from 'next';
import { LoginScreen } from '@/features/auth/views/LoginScreen/LoginScreen';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

export const metadata: Metadata = {
  title: 'Sign In to Your AI Classroom',
  description:
    'Sign in to your Learny Labs account to access personalized 1-on-1 tutoring sessions, view smart blackboard archives, and continue your learning trajectory.',
  alternates: {
    canonical: `${siteUrl}/login`,
  },
  openGraph: {
    title: 'Sign In to Your AI Classroom | Learny Labs',
    description: 'Sign in to access your AI tutoring sessions and interactive blackboard study notes.',
    url: `${siteUrl}/login`,
    type: 'website',
  },
};

export default function LoginPage() {
  return <LoginScreen />;
}
