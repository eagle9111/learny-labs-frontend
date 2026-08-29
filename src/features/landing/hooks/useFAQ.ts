'use client';

import { useState } from 'react';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq_1',
    question: 'How is a Socratic tutor different from standard AI chatbots?',
    answer:
      'Instead of generating quick answers for you to copy, our Socratic tutor speaks with you in real time to guide your thinking. It asks clarifying questions, breaks down complex problems into manageable steps, and ensures you understand the underlying concepts before moving forward.',
  },
  {
    id: 'faq_2',
    question: 'How long can a live voice session last?',
    answer:
      'You can hold continuous live voice sessions for up to 1 hour with persistent memory. The AI remembers every equation, question, and topic covered in the session and automatically saves all notes, blackboard drawings, and summaries to your library.',
  },
  {
    id: 'faq_3',
    question: 'How does the platform identify my weaknesses and knowledge gaps?',
    answer:
      'As you speak and solve problems, the system tracks your accuracy, hesitation patterns, and recurring mistakes across subjects. It builds a personal diagnostic profile and dynamically adjusts future sessions to help you conquer those specific weak areas.',
  },
  {
    id: 'faq_4',
    question: 'How do credits work, and what can I do with them?',
    answer:
      'Credits are flexible and never expire. A single 100-credit pack provides approximately 1 hour and 40 minutes of live interactive voice tutoring or up to 900 adaptive practice questions. You only spend credits during active learning sessions.',
  },
  {
    id: 'faq_5',
    question: 'Can I study subjects outside of standard school curriculums?',
    answer:
      'Absolutely. You can explore any topic from history, programming, and foreign languages to advanced university sciences. You can also upload your own lecture PDFs, notes, and problem sets to tutor you on your exact syllabus.',
  },
];

export const useFAQ = () => {
  const [openId, setOpenId] = useState<string | null>('faq_1');

  const toggleFAQ = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return {
    faqs: FAQ_ITEMS,
    openId,
    toggleFAQ,
  };
};
