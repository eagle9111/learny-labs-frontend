import React from 'react';
import { FAQ_ITEMS } from '@/features/landing/constants/faq.constants';

export const JsonLd: React.FC = () => {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Learny Labs',
    alternateName: ['LearnyLabs', 'Learny Labs AI Tutor'],
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const softwareAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Learny Labs',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    url: baseUrl,
    description:
      'Interactive AI tutor with real-time Socratic voice conversations, step-by-step mathematical derivations, live simulations, adaptive weakness profiling, and on-demand diagnostic quizzes.',
    offers: {
      '@type': 'Offer',
      price: '1.00',
      priceCurrency: 'USD',
      description: 'Pay-as-you-go credit packages starting at $1.00 USD',
    },
    featureList: [
      'Real-time Socratic voice tutoring',
      'Step-by-step mathematical derivations on interactive canvas',
      'Live physics and logic simulations with tweakable variables',
      'Adaptive weakness profiling and personalized learning paths',
      'Smart auto-pause when switching tabs or going idle',
      'On-demand targeted MCQ quiz generation',
      'Comprehensive session analytics and progress tracking',
      'Full session replay, revision, and PDF export',
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Learny Labs — AI Tutor & Interactive Learning Platform',
    url: baseUrl,
    description:
      'The interactive AI voice tutor that helps students understand concepts deeply through step-by-step derivations, live simulations, and adaptive quizzes.',
    isPartOf: {
      '@type': 'WebSite',
      name: 'Learny Labs',
      url: baseUrl,
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  const navigationSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: [
      {
        '@type': 'SiteNavigationElement',
        position: 1,
        name: 'Pricing',
        description: 'Flexible credit packs, pay-once session guarantees, and 1,500,000 daily fair-use tokens.',
        url: `${baseUrl}/pricing`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 2,
        name: 'Portal',
        description: 'Sign in to access your interactive classroom sessions and study history.',
        url: `${baseUrl}/login`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 3,
        name: 'Contact & Support',
        description: 'Direct assistance and support for the Learny Labs learning platform.',
        url: `${baseUrl}/contact`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 4,
        name: 'Privacy Policy',
        description: 'Data protection policies and zero foundation-model training commitment.',
        url: `${baseUrl}/privacy`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 5,
        name: 'Terms of Use',
        description: 'Operational guidelines, credit rules, and fair usage terms.',
        url: `${baseUrl}/terms`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(navigationSchema) }}
      />
    </>
  );
};
