import { adminEmailApi } from '@/core/apis/adminEmail.api';
import {
  AdminSendEmailRequest,
  AdminSendEmailResponse,
  AdminEmailBadgeType,
  EmailPresetItem,
  EmailCtaPresetItem,
  EmailTemplatePreset,
} from '../interfaces/adminEmail.interface';

export const EMAIL_GREETING_PRESETS: EmailPresetItem[] = [
  {
    id: 'formal',
    label: 'Formal Salutation',
    snippet: 'Dear [Student Name],',
    description: 'Executive & respectful tone for official matters',
  },
  {
    id: 'friendly',
    label: 'Warm & Friendly',
    snippet: 'Hi [Student Name],',
    description: 'Casual, supportive, and engaging',
  },
  {
    id: 'motivating',
    label: 'Academic Motivation',
    snippet: 'Hello [Student Name] — Ready for your next learning breakthrough?',
    description: 'Encouraging tone to spark study excitement',
  },
  {
    id: 'member',
    label: 'Valued Learner',
    snippet: 'Dear Learny Labs Learner,',
    description: 'Broad salutation suitable for general announcements',
  },
  {
    id: 'executive',
    label: 'Academic Advisory',
    snippet: 'Greetings from the Learny Labs Academic Advisory Board,',
    description: 'High-authority administrative address',
  },
];

export const EMAIL_ENDING_PRESETS: EmailPresetItem[] = [
  {
    id: 'academic_team',
    label: 'Academic Team',
    snippet: 'Warm regards,\nThe Learny Labs Academic Team\nhelp@learny-labs.com',
    description: 'Standard faculty & academic sign-off',
  },
  {
    id: 'faculty',
    label: 'Tutoring Faculty',
    snippet: 'Best wishes on your learning journey,\nLearny Labs Tutoring Faculty',
    description: 'Pedagogical and mentor-focused',
  },
  {
    id: 'administration',
    label: 'Platform Administration',
    snippet: 'Sincerely,\nPlatform Administration Desk\nLearny Labs MENA',
    description: 'Official corporate and system administration',
  },
  {
    id: 'student_success',
    label: 'Student Success',
    snippet: 'Rooting for your success,\nStudent Experience & Support Team',
    description: 'Student advocacy and care sign-off',
  },
];

export const EMAIL_CTA_PRESETS: EmailCtaPresetItem[] = [
  {
    id: 'classroom',
    label: 'Enter Classroom',
    cta_text: 'Enter Your Live Classroom',
    cta_url: 'https://learny-labs.com/classroom',
  },
  {
    id: 'pricing',
    label: 'Claim Credits',
    cta_text: 'Claim Your Complimentary Credits',
    cta_url: 'https://learny-labs.com/payment',
  },
  {
    id: 'dashboard',
    label: 'Student Dashboard',
    cta_text: 'View Your Learning Dashboard',
    cta_url: 'https://learny-labs.com/dashboard',
  },
  {
    id: 'session_setup',
    label: 'Schedule Session',
    cta_text: 'Start New Tutoring Session',
    cta_url: 'https://learny-labs.com/session-setup',
  },
  {
    id: 'support',
    label: 'Contact Support',
    cta_text: 'Contact Dedicated Support Desk',
    cta_url: 'mailto:help@learny-labs.com',
  },
];

export const EMAIL_TEMPLATE_PRESETS: EmailTemplatePreset[] = [
  {
    id: 'credit_reward',
    title: '🎁 Complimentary Learning Credits',
    badgeText: 'Special Reward Granted',
    badgeType: AdminEmailBadgeType.REWARD,
    subject: 'A Special Gift: Complimentary Learning Credits Added to Your Account!',
    headline: 'Celebrate Your Progress with Bonus Tutoring Credits',
    greeting: 'Hi [Student Name],',
    body: `We have been following your study progress on Learny Labs, and we could not be more thrilled with your dedication and curiosity.

To celebrate your hard work and help you dive even deeper into your upcoming subjects, our academic team has awarded your account complimentary learning credits.

These credits are live on your balance right now and ready for your next interactive session with your AI tutor. No conditions, no expirations — just more time for you to ask questions and master difficult concepts.`,
    ctaText: '',
    ctaUrl: '',
    signOff: 'Warm regards,\nThe Learny Labs Academic Team\nhelp@learny-labs.com',
  },
  {
    id: 'feature_announcement',
    title: '✨ Platform Feature Upgrade',
    badgeText: 'New Innovation Live',
    badgeType: AdminEmailBadgeType.ANNOUNCEMENT,
    subject: 'New on Learny Labs: Smarter Whiteboard Visualizations & Interactive Labs',
    headline: 'Your Learning Experience Just Got an Upgrade',
    greeting: 'Dear Learny Labs Learner,',
    body: `We are committed to making your 1-on-1 tutoring sessions the most engaging and effective learning experience in the region.

Today, we are thrilled to unveil powerful upgrades to your classroom:
• Real-time animated canvas simulations for physics, waves, and mechanics.
• Interactive 4-quadrant Cartesian graphing directly on the blackboard.
• Enhanced AI voice naturalness with zero latency for smoother conversational dialogues.

Log in today to explore these new visual tools during your next study session.`,
    ctaText: '',
    ctaUrl: '',
    signOff: 'Best wishes on your studies,\nLearny Labs Tutoring Faculty',
  },
  {
    id: 'study_motivation',
    title: '📚 Weekly Motivation & Goal Check-in',
    badgeText: 'Academic Check-In',
    badgeType: AdminEmailBadgeType.INFO,
    subject: 'Keep Reaching Higher: Tips for Mastering Your Topics This Week',
    headline: 'Your Goals Are Within Reach',
    greeting: 'Hello [Student Name] — Ready for your next learning breakthrough?',
    body: `Consistency is the secret to mastering difficult subjects. Whether you are tackling complex calculus, mastering computer science, or analyzing scientific phenomena, your AI tutor is ready 24/7 to guide you through every step.

Try spending just 15 minutes today exploring one concept on your blackboard. You will be amazed at how quickly small daily sessions compound into effortless mastery.

Remember: you have full control over your tutor. Ask for hints, explore analogies, or test your intuition with interactive quizzes whenever you are ready.`,
    ctaText: '',
    ctaUrl: '',
    signOff: 'Rooting for your success,\nStudent Experience & Support Team',
  },
  {
    id: 'security_notice',
    title: '🛡️ Important Account & System Notice',
    badgeText: 'Official System Communication',
    badgeType: AdminEmailBadgeType.SECURITY,
    subject: 'Important Information Regarding Your Learny Labs Account',
    headline: 'System Maintenance & Security Best Practices',
    greeting: 'Dear [Student Name],',
    body: `We take the safety and privacy of your learning data with the utmost seriousness.

We are writing to provide a routine platform update and remind all members of security best practices:
• Always ensure you access Learny Labs through our verified secure domain: https://learny-labs.com
• Learny Labs faculty will never ask you for your personal passwords or payment secrets.
• If you ever notice suspicious account activity, contact our desk immediately.

Thank you for being a valued part of the Learny Labs community.`,
    ctaText: '',
    ctaUrl: '',
    signOff: 'Sincerely,\nPlatform Administration Desk\nLearny Labs MENA',
  },
  {
    id: 'blank',
    title: '📝 Clean Blank Composer',
    badgeText: 'Platform Notice',
    badgeType: AdminEmailBadgeType.ANNOUNCEMENT,
    subject: '',
    headline: '',
    greeting: 'Dear [Student Name],',
    body: '',
    ctaText: '',
    ctaUrl: '',
    signOff: 'Warm regards,\nThe Learny Labs Team\nhelp@learny-labs.com',
  },
];

export const adminEmailService = {
  sendEmail: async (payload: AdminSendEmailRequest): Promise<AdminSendEmailResponse> => {
    return await adminEmailApi.sendEmail(payload);
  },

  previewEmail: async (payload: AdminSendEmailRequest): Promise<{ html: string }> => {
    return await adminEmailApi.previewEmail(payload);
  },

  lookupUser: async (
    email: string
  ): Promise<{ found: boolean; email: string; full_name: string | null; role?: string }> => {
    return await adminEmailApi.lookupUser(email);
  },
};
