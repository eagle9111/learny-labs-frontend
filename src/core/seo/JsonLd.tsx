import React from 'react';
import { FAQ_ITEMS } from '@/features/landing/constants/faq.constants';

export const JsonLd: React.FC = () => {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

  const brandSchema = {
    '@context': 'https://schema.org',
    '@type': 'Brand',
    name: 'Learny Labs',
    url: baseUrl,
    logo: `${baseUrl}/icon.png`,
    description: 'Smart AI tutor with an interactive voice blackboard that helps students understand concepts deeply and ace every subject.',
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Learny Labs',
    alternateName: ['LearnyLabs', 'Learny Labs AI Tutor', 'Learny Labs Educational AI'],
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
    name: 'Learny Labs - AI Tutor & Smart Blackboard',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    url: baseUrl,
    description: 'Interactive AI tutor equipped with real-time voice conversations, dynamic visual blackboard derivations, auto-generated quizzes, and adaptive learning diagnostics.',
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
      description: 'Free starter tier with available credit upgrades',
    },
    featureList: [
      'Real-time Socratic voice tutoring',
      'Smart blackboard with automatic diagrams and equations',
      'Adaptive MCQ quiz generation & performance tracking',
      'Full session memory & persistent learning profiles',
      'Multi-language tutoring in English, Arabic, Spanish, French, German',
    ],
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(brandSchema) }}
      />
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
};
