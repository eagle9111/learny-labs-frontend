/**
 * Formats and localizes real-time AI thinking/pipeline labels for the top status pill.
 * Ensures that labels adhere strictly to either English or the student's selected session language (e.g. Arabic).
 */
export const formatThinkingStepLabel = (
  rawLabel: string | null | undefined,
  languageCode?: string
): string => {
  const isArabic = Boolean(languageCode?.toLowerCase().startsWith('ar'));

  // Default labels when idle or generic thinking
  if (!rawLabel || !rawLabel.trim()) {
    return isArabic ? 'جاري التفكير والتخطيط للإجابة...' : 'Planning the next response...';
  }

  const clean = rawLabel.trim();

  // If already in Arabic, preserve as-is
  if (/[\u0600-\u06FF]/.test(clean)) {
    return clean;
  }

  // If Arabic session is active, localize common English pipeline events
  if (isArabic) {
    const lower = clean.toLowerCase();
    if (lower.includes('thinking') || lower.includes('planning') || lower.includes('response') || lower.includes('completing')) {
      return 'جاري التفكير والتخطيط للإجابة...';
    }
    if (lower.includes('simulation') || lower.includes('model') || lower.includes('controls')) {
      return 'جاري بناء المحاكاة التفاعلية...';
    }
    if (lower.includes('board') || lower.includes('blackboard') || lower.includes('clearing') || lower.includes('adding')) {
      return 'جاري تنظيم وتحديث السبورة...';
    }
    if (lower.includes('document') || lower.includes('reading') || lower.includes('page') || lower.includes('context')) {
      return 'جاري قراءة مستندك وسياق الجلسة...';
    }
    if (lower.includes('intent') || lower.includes('understanding') || lower.includes('reflecting') || lower.includes('question')) {
      return 'جاري فهم وتحليل سؤالك...';
    }
    if (lower.includes('calculation') || lower.includes('math') || lower.includes('checking') || lower.includes('accuracy')) {
      return 'التحقق من صحة العملية الحسابية...';
    }
    if (lower.includes('search') || lower.includes('web')) {
      return 'جاري البحث عبر الويب...';
    }
    if (lower.includes('visual') || lower.includes('image')) {
      return 'جاري تجهيز الصورة التوضيحية...';
    }
    return 'جاري التفكير والتخطيط للإجابة...';
  }

  // English session: prevent raw internal thought dumps like "Thinking: <tokens>..."
  if (clean.startsWith('Thinking:') || clean.startsWith('Thought:')) {
    return 'Planning the next response...';
  }

  return clean;
};
