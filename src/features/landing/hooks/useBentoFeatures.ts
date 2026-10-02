export enum BentoCardType {
  VOICE_TUTORING = 'VOICE_TUTORING',
  BLACKBOARD_DERIVATIONS = 'BLACKBOARD_DERIVATIONS',
  ADAPTIVE_PRACTICE = 'ADAPTIVE_PRACTICE',
}

export interface BentoShowcaseItem {
  id: string;
  type: BentoCardType;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
}

export const SHOWCASE_CARDS: BentoShowcaseItem[] = [
  {
    id: 'voice-tutoring',
    type: BentoCardType.VOICE_TUTORING,
    title: 'Adaptive Voice Tutoring',
    subtitle: 'Real-time conversational voice tutoring that listens, guides your reasoning, and adapts to your pace.',
    imageSrc: '/images/showcase_voice_tutoring.jpg',
    imageAlt: 'University student engaged in real-time voice tutoring with Learny Labs AI',
  },
  {
    id: 'socratic-guidance',
    type: BentoCardType.BLACKBOARD_DERIVATIONS,
    title: 'Socratic Reasoning Engine',
    subtitle: 'Detects conceptual hesitation in real time, delivering gentle nudges that teach you how to think.',
    imageSrc: '/images/manrev.png',
    imageAlt: 'Focused student working through complex problems with Learny Labs Socratic tutor',
  },
  {
    id: 'adaptive-practice',
    type: BentoCardType.ADAPTIVE_PRACTICE,
    title: 'Targeted Problem Sets',
    subtitle: 'Adaptive diagnostic challenges that pinpoint misconceptions and guide you toward full mastery.',
    imageSrc: '/images/womanrev.png',
    imageAlt: 'Student taking notes and solving adaptive problem sets',
  },
];

export const useBentoFeatures = () => {
  return {
    cards: SHOWCASE_CARDS,
  };
};
