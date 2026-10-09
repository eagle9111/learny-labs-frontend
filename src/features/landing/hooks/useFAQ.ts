'use client';

import { useState } from 'react';
import { FAQ_ITEMS, FAQItem } from '../constants/faq.constants';

export type { FAQItem };
export { FAQ_ITEMS };

export const useFAQ = (items: FAQItem[] = FAQ_ITEMS) => {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleFAQ = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return {
    faqs: items,
    openId,
    toggleFAQ,
  };
};
