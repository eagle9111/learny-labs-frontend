export interface AceFeatureItem {
  id: string;
  title: string;
  description: string;
}

export const ACE_FEATURES: AceFeatureItem[] = [
  {
    id: 'weakness-profiling',
    title: 'Adaptive Diagnostics',
    description:
      'Pinpoints hesitations and recurring weak spots to guide you toward solving problems autonomously.',
  },
  {
    id: 'session-export',
    title: 'One-Click Session Export',
    description:
      'Every blackboard formula, diagram, and transcript automatically saved as a study guide or clean PDF.',
  },
  {
    id: 'real-world-intuition',
    title: 'Interactive Visual Labs',
    description:
      'Explore live 2D simulations and coordinate planes that reveal how concepts behave in the real world.',
  },
  {
    id: 'smart-autopause',
    title: 'Smart Auto-Pause',
    description:
      'Timer pauses instantly when you step away or switch tabs zero credits wasted on dead air.',
  },
  {
    id: 'custom-mcq',
    title: 'Targeted Practice Drills',
    description:
      'On-demand diagnostic quizzes calibrated to test your exact conceptual depth and exam readiness.',
  },
  {
    id: 'deep-analytics',
    title: 'Mastery Progression',
    description:
      'Real-time metrics tracking comprehension velocity, topic retention, and historical mastery.',
  },
];

