/**
 * Dynamic pricing calculation utility with gentle volume discounts for larger credit packages.
 * Base: 48 credits = $1.00 USD.
 * Model: Qwen 3.8 Flash.
 * 1 credit = 1 minute of live tutoring (170 credits = ~2 Hours 50 Mins).
 * 1 credit = 4 MCQ questions (170 credits = ~680 MCQs).
 */

export interface DynamicPriceResult {
  price: number;
  effectiveCentsPerCredit: number;
  discountPercent: number;
}

export function getVolumeDiscountPercent(credits: number): number {
  if (credits < 200) return 0;
  if (credits < 300) return 2;
  if (credits < 500) return 3;
  if (credits < 750) return 5;
  if (credits < 1000) return 7;
  if (credits < 2000) return 8;
  if (credits < 3000) return 10;
  if (credits < 5000) return 12;
  if (credits < 10000) return 15;
  return 18;
}

export function calculateDynamicPrice(credits: number): DynamicPriceResult {
  if (!credits || credits <= 0) {
    return { price: 0, effectiveCentsPerCredit: 0, discountPercent: 0 };
  }

  const discountPercent = getVolumeDiscountPercent(credits);
  const basePrice = credits / 48;
  const price = Math.round(basePrice * (1 - discountPercent / 100) * 100) / 100;
  const effectiveCentsPerCredit = (price / credits) * 100;

  return {
    price,
    effectiveCentsPerCredit,
    discountPercent,
  };
}

export function calculateDashboardCredits(durationMinutes: number): number {
  if (durationMinutes <= 0) return 0;
  // Calibrated for Qwen 3.8 Flash: 1 credit per minute
  return Math.ceil(durationMinutes);
}

export function calculateMcqCredits(questionCount: number): number {
  if (questionCount <= 0) return 0;
  // Calibrated for Qwen 3.8 Flash: 4 questions per credit
  return Math.ceil(questionCount / 4);
}

export const MCQ_SESSION_GROUNDING_CREDITS = 5;
export const MCQ_DOCUMENT_GROUNDING_CREDITS = 5;

export interface QuizCostBreakdown {
  questionCount: number;
  baseCredits: number;
  sessionCredits: number;
  documentCredits: number;
  sessionExtraCredits: number;
  documentExtraCredits: number;
  totalCredits: number;
}

export type QuizCreditBreakdown = QuizCostBreakdown;

export function calculateQuizCredits(
  questionCount: number,
  hasSession: boolean = false,
  hasDocument: boolean = false
): QuizCostBreakdown {
  const baseCredits = calculateMcqCredits(questionCount);
  const sessionCredits = hasSession ? MCQ_SESSION_GROUNDING_CREDITS : 0;
  const documentCredits = hasDocument ? MCQ_DOCUMENT_GROUNDING_CREDITS : 0;
  const totalCredits = baseCredits + sessionCredits + documentCredits;

  return {
    questionCount,
    baseCredits,
    sessionCredits,
    documentCredits,
    sessionExtraCredits: sessionCredits,
    documentExtraCredits: documentCredits,
    totalCredits,
  };
}

export function calculateSessionCredits(durationMinutes: number): number {
  return calculateDashboardCredits(durationMinutes);
}


