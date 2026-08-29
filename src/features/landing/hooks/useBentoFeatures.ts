export interface BentoCardFeature {
  id: string;
  type: 'image' | 'record';
  title: string;
  caption: string;
  detailedDescription: string;
  imageSrc?: string;
  accentColor: string;
}

export const BENTO_CARD_FEATURES: BentoCardFeature[] = [
  {
    id: 'adaptive',
    type: 'image',
    title: 'Adaptive Learning',
    caption: 'Personalized curriculum for your comprehension gaps',
    detailedDescription:
      'Pinpoints your learning bottlenecks in real time, adapting Socratic hints for faster conceptual mastery.',
    imageSrc: '/images/adaptive.jpeg',
    accentColor: '#10b981',
  },
  {
    id: 'recording',
    type: 'record',
    title: 'Screen & Audio Recording',
    caption: 'Live blackboard derivations and voice replays',
    detailedDescription:
      'Records every live chalkboard step, spoken explanation, and derivation with instant searchable transcripts.',
    accentColor: '#3b82f6',
  },
  {
    id: 'quizzes',
    type: 'image',
    title: 'Smart MCQ Quizzes',
    caption: 'AI-generated active recall practice tests',
    detailedDescription:
      'Generates tailored active-recall quizzes from your study sessions with instant diagnostic scoring.',
    imageSrc: '/images/mcq.jpeg',
    accentColor: '#8b5cf6',
  },
];

export const useBentoFeatures = () => {
  return {
    features: BENTO_CARD_FEATURES,
  };
};
