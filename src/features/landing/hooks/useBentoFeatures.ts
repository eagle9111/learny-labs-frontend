export interface BentoCardFeature {
  id: string;
  type: 'image' | 'record';
  title: string;
  caption: string;
  detailedDescription: string;
  imageSrc?: string;
  accentColor: string;
  tag: string;
}

export const BENTO_CARD_FEATURES: BentoCardFeature[] = [
  {
    id: 'adaptive',
    type: 'image',
    title: 'Adaptive Learning',
    caption: 'Personalized guidance for your tricky topics',
    detailedDescription:
      'Spots where you get stuck in real time, offering helpful hints to guide you to the answer without giving it away.',
    imageSrc: '/images/adaptive.jpeg',
    accentColor: '#10b981',
    tag: 'Adaptive AI',
  },
  {
    id: 'recording',
    type: 'record',
    title: 'Screen & Audio Recording',
    caption: 'Live board walkthroughs and voice replays',
    detailedDescription:
      'Captures every spoken explanation and chalkboard step so you can replay and search any moment of your session.',
    accentColor: '#3b82f6',
    tag: 'Live Capture',
  },
  {
    id: 'quizzes',
    type: 'image',
    title: 'Smart MCQ Quizzes',
    caption: 'Instant practice quizzes to test your recall',
    detailedDescription:
      'Creates quick practice quizzes straight from what you just learned, making sure key concepts stick before exam day.',
    imageSrc: '/images/mcq.jpeg',
    accentColor: '#8b5cf6',
    tag: 'Active Recall',
  },
];

export const useBentoFeatures = () => {
  return {
    features: BENTO_CARD_FEATURES,
  };
};
