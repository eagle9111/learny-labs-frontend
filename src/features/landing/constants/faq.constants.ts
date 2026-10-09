export interface FAQItem { id: string; question: string; answer: string; }
export const FAQ_ITEMS: FAQItem[] = [
  { id: 'learn', question: 'What can I learn with Learny Labs?', answer: 'Start with a topic you want to understand: a concept from class, a skill for work, or a question from your own notes. Your tutor explains through conversation and a live board.' },
  { id: 'voice', question: 'How does a voice lesson work?', answer: 'Speak with your tutor and follow the explanation on the board. You can ask more questions and work through the next step together.' },
  { id: 'materials', question: 'Can I use my own materials?', answer: 'You can upload documents to your learning workspace and use them as context for your lesson. The upload area shows which file types you can add.' },
  { id: 'demo', question: 'What do the previews on this page show?', answer: 'They show the classroom board, transcripts, quizzes, and study materials using example content. Sign in to start your own lesson.' },
  { id: 'accuracy', question: 'Can the tutor make mistakes?', answer: 'Yes. AI explanations can contain mistakes. Check important facts and calculations against trusted sources, especially when accuracy matters.' },
  { id: 'notes', question: 'Can I return to a lesson later?', answer: 'Your workspace includes session transcripts and board content, so you can revisit what you covered.' },
  { id: 'policies', question: 'Where can I read about plans, billing, and refunds?', answer: 'Visit the Pricing page and read the Terms and Refund policy for the current details.' },
];
