'use client';

import { useState } from 'react';
import { FAQ_ITEMS, FAQItem } from '../constants/faq.constants';

export type { FAQItem };
export { FAQ_ITEMS };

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
