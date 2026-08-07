export type LearningStyle = 'VISUAL' | 'AUDITORY' | 'READING_WRITING' | 'KINESTHETIC' | 'UNKNOWN';
export type PreferredPace = 'FAST' | 'MODERATE' | 'SLOW' | 'ADAPTIVE';

export interface UserLearningProfile {
  id: string;
  user_id: string;
  learning_style: LearningStyle;
  preferred_pace: PreferredPace;
  interests?: string;
  strengths?: string;
  weaknesses?: string;
  goals?: string;
}

export type FrustrationTolerance = 'LOW' | 'MEDIUM' | 'HIGH';
export type AttentionSpan = 'SHORT' | 'AVERAGE' | 'LONG';
export type MotivationLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type FeedbackStyle = 'DIRECT' | 'GENTLE' | 'SOCRATIC' | 'ENCOURAGING';
export type CommunicationStyle = 'CONCISE' | 'DETAILED' | 'CASUAL' | 'FORMAL';

export interface UserPersonaProfile {
  id: string;
  user_id: string;
  understanding_confidence: number;
  frustration_tolerance: FrustrationTolerance;
  attention_span: AttentionSpan;
  motivation_level: MotivationLevel;
  preferred_feedback_style: FeedbackStyle;
  communication_style: CommunicationStyle;
  custom_observations?: string;
}
