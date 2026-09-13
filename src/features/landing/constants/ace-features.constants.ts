export interface AceFeatureItem {
  id: string;
  title: string;
  description: string;
}

export const ACE_FEATURES: AceFeatureItem[] = [
  {
    id: 'weakness-profiling',
    title: 'Adaptive Weakness Profiling',
    description:
      'AI analyzes your learning style, hesitations, and recurring weak points to guide you toward solving problems entirely on your own.',
  },
  {
    id: 'session-export',
    title: 'Full Session Revision & Export',
    description:
      'Every derivation, diagram, transcript, and note is automatically saved and ready to review or export as a clean PDF at any time.',
  },
  {
    id: 'real-world-intuition',
    title: 'Real-World Practical Intuition',
    description:
      'Explore tangible real-life scenarios and dynamic simulations that show how concepts actually work, instead of memorizing dry rules.',
  },
  {
    id: 'smart-autopause',
    title: 'Smart Auto-Pause Protection',
    description:
      'Sessions automatically pause the moment you stop speaking or switch browser tabs, ensuring not a single second of time is wasted.',
  },
  {
    id: 'custom-mcq',
    title: 'Custom On-Demand Quizzes',
    description:
      'Generate targeted multiple-choice practice drills tailored precisely to the topics and difficulty levels you want to master.',
  },
  {
    id: 'deep-analytics',
    title: 'Comprehensive Session Analytics',
    description:
      'Get in-depth insights into your learning progress with detailed metrics on comprehension speed, mastery gains, and retention trends.',
  },
];

