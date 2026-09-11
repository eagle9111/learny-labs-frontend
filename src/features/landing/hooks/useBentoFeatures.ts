export enum ShowcaseCardType {
  GRADIENT = 'gradient',
  IMAGE = 'image',
  PILL = 'pill',
  PEEK = 'peek',
}

export interface BentoShowcaseCard {
  id: string;
  type: ShowcaseCardType;
  title?: string;
  subtitle?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export const SHOWCASE_CARDS: {
  col1Top: BentoShowcaseCard;
  col1Bottom: BentoShowcaseCard;
  col2: BentoShowcaseCard;
  col3Top: BentoShowcaseCard;
  col3Bottom: BentoShowcaseCard;
} = {
  col1Top: {
    id: 'screen-recording',
    type: ShowcaseCardType.GRADIENT,
    title: 'Screen & Audio Recording',
    subtitle: 'Captures every spoken explanation and chalkboard step so you can replay any moment.',
  },
  col1Bottom: {
    id: 'col1-bottom-peek',
    type: ShowcaseCardType.PEEK,
  },
  col2: {
    id: 'adaptive-learning',
    type: ShowcaseCardType.IMAGE,
    imageSrc: '/images/adaptive.jpeg',
    imageAlt: 'Adaptive Learning with real-time hints and guidance',
    title: 'Adaptive Learning',
    subtitle: 'Spots where you get stuck in real time, offering helpful hints without giving answers away.',
  },
  col3Top: {
    id: 'col3-top-pill',
    type: ShowcaseCardType.PILL,
  },
  col3Bottom: {
    id: 'smart-mcq-quizzes',
    type: ShowcaseCardType.IMAGE,
    imageSrc: '/images/smart_quiz_showcase.jpg',
    imageAlt: 'Smart MCQ Quizzes generated from your session',
    title: 'Smart MCQ Quizzes',
    subtitle: 'Instant practice quizzes generated from your session to reinforce recall before exam day.',
  },
};

export const useBentoFeatures = () => {
  return {
    showcase: SHOWCASE_CARDS,
  };
};
