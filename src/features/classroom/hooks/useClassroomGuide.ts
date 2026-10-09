import { useState } from 'react';
import { GuideItem } from '../interfaces/classroom_guide.interface';

const CLASSROOM_GUIDE_ITEMS: GuideItem[] = [
  {
    id: 'blackboard-visuals',
    question: 'How do I render concept maps, tables, diagrams, and plots?',
    answer:
      'The blackboard supports real-time concept maps, comparison tables, event timelines, data plots, and formulas. Tell the tutor what to visualize at any time.',
    exampleCommands: [
      '"Create a timeline of this event"',
      '"Show a vocabulary table"',
      '"Draw a concept map for this topic"',
      '"Plot this curve on the board"'
    ]
  },
  {
    id: 'interactive-simulations',
    question: 'How do I launch interactive models and simulations?',
    answer:
      'Say "Build a simulation." A dynamic HTML5 canvas will render on your blackboard with real-time sliders you can drag to manipulate variables or systems dynamically.',
    exampleCommands: [
      '"Build an interactive simulation for this concept"',
      '"Show a dynamic simulation with controls"',
      '"Simulate how these variables interact"'
    ]
  },
  {
    id: 'code-sandbox-inspection',
    question: 'How do I inspect cards in full screen or run code?',
    answer:
      'Click the maximize icon on any card on the blackboard. You can view formulas in large format, copy text with one click, or write and execute Python and JavaScript code live in the sandbox.',
    exampleCommands: [
      'Click maximize on any board card',
      'Run Python or JS code live in the sandbox',
      'Copy LaTeX or code snippet'
    ]
  },
  {
    id: 'board-cleanup-recovery',
    question: 'How do I clean up or restore blackboard notes?',
    answer:
      'Say "Clear the board" to wipe the screen for a new problem. If you ever need earlier notes back, simply say "Restore our previous notes" or "Bring back that diagram."',
    exampleCommands: [
      '"Clear the board"',
      '"Wipe the board"',
      '"Restore our previous diagram"'
    ]
  },
  {
    id: 'voice-instant-interruption',
    question: 'Can I interrupt the tutor while it is speaking?',
    answer:
      'Yes, instantly! Start talking naturally or click the "Interrupt" button in the bottom control bar. The tutor immediately silences audio and listens to your clarification or thought.',
    exampleCommands: [
      '"Wait, stop for a second"',
      '"Why did you do that step?"',
      'Click the Interrupt button or press Space'
    ]
  },
  {
    id: 'pdf-worksheet-progression',
    question: 'How do I study from an uploaded PDF, book, or document?',
    answer:
      'Your AI tutor locks onto your uploaded document and studies it with you sequentially. Even if you answer multiple questions right, it will not jump away—it advances directly to the next section or question in your document. Say "Let\'s do Section 1" or ask to open a specific page to get started.',
    exampleCommands: [
      '"Let\'s start with Page 3"',
      '"Explain this clause in the contract"',
      '"What is the next topic in the text?"'
    ]
  },
  {
    id: 'getting-hints-breakdown',
    question: 'What if I get stuck on a difficult concept or exercise?',
    answer:
      'Never stay stuck! Ask for a hint or a breakdown. The tutor uses step-by-step guidance to give you the intuition or the first step without spoiling the final answer.',
    exampleCommands: [
      '"Can you give me a hint?"',
      '"What is the first step?"',
      '"Break this concept down"'
    ]
  },
  {
    id: 'diagnostic-quizzes',
    question: 'How do I test my active recall or trigger a practice quiz?',
    answer:
      'Say "Quiz me on this topic." The tutor renders interactive Multiple Choice Question (MCQ) cards directly on the board to test your understanding and record your score.',
    exampleCommands: [
      '"Quiz me with 3 questions"',
      '"Test my active recall on this"',
      '"Give me a quick practice check"'
    ]
  },
  {
    id: 'skipping-or-custom-problems',
    question: 'Can I jump between questions or request custom practice problems?',
    answer:
      'Yes! By default, the tutor stays on your document. If you want to jump ahead or test yourself with an extra challenge, simply direct the tutor to switch or generate a custom problem.',
    exampleCommands: [
      '"Skip to Question 10"',
      '"Give me a harder variation of this problem"',
      '"Let\'s switch to another topic"'
    ]
  }
];

export const useClassroomGuide = () => {
  const [openId, setOpenId] = useState<string | null>('blackboard-visuals');

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return {
    items: CLASSROOM_GUIDE_ITEMS,
    openId,
    toggleItem,
  };
};
