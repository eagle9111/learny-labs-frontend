import { LearningCardData, LearningCardType } from '@/features/classroom/services/learning-card.service';
export interface DemoStep { caption: string; board: LearningCardData; }
export interface DemoLesson { id: string; topic: string; prompt: string; type: LearningCardType; steps: DemoStep[]; }
export const DEMO_LESSONS: DemoLesson[] = [
  { id: 'language', topic: 'Languages', prompt: 'How do I order politely in Spanish?', type: 'vocabulary', steps: [
    { caption: 'Start with a greeting. Hola means hello. Buenos días means good morning.', board: { title: 'A little Spanish goes a long way.', entries: [{ label: 'Hola', detail: 'Hello' }, { label: 'Buenos días', detail: 'Good morning' }] } },
    { caption: 'Use quisiera to say “I would like.” It is a polite way to make a request.', board: { title: 'From a word to a conversation.', entries: [{ label: 'Quisiera…', detail: 'I would like…' }, { label: 'un café', detail: 'a coffee' }] } },
    { caption: 'Put them together: Quisiera un café, por favor. I would like a coffee, please.', board: { title: 'Quisiera un café, por favor.', entries: [{ label: 'Quisiera', detail: 'I would like' }, { label: 'por favor', detail: 'please' }] } },
    { caption: 'Your turn. How would you politely ask for a tea? Try: Quisiera un té, por favor.', board: { title: 'Now make it your own.', entries: [{ label: 'un té', detail: 'a tea' }, { label: 'Gracias', detail: 'Thank you' }] } },
  ] },
  { id: 'history', topic: 'History', prompt: 'Why did the Roman Republic collapse?', type: 'timeline', steps: [
    { caption: 'The Republic’s collapse was a long process. Here are three turning points, not a single cause.', board: { title: 'A republic under pressure.', entries: [{ label: '133 BCE', detail: 'Tiberius Gracchus is killed amid disputes over land reform.' }] } },
    { caption: 'Sulla marched on Rome in 88 BCE. Using an army in a political conflict weakened republican norms.', board: { title: 'Politics meets military power.', entries: [{ label: '133 BCE', detail: 'Conflict over land and representation.' }, { label: '88 BCE', detail: 'Sulla marches on Rome.' }] } },
    { caption: 'In 49 BCE, Caesar crossed the Rubicon, beginning a civil war against Pompey and his allies.', board: { title: 'The conflict becomes civil war.', entries: [{ label: '88 BCE', detail: 'Military force enters domestic politics.' }, { label: '49 BCE', detail: 'Caesar crosses the Rubicon.' }] } },
    { caption: 'In 27 BCE, Octavian received the title Augustus. Power was concentrated under the new imperial system.', board: { title: 'From republic to empire.', entries: [{ label: '49 BCE', detail: 'Civil war accelerates the crisis.' }, { label: '27 BCE', detail: 'Octavian becomes Augustus.' }] } },
  ] },
  { id: 'code', topic: 'Code & tech', prompt: 'What does a for loop actually do?', type: 'steps', steps: [
    { caption: 'A loop repeats an instruction for each item. Start with a list of three names.', board: { title: 'One instruction. Three names.', entries: [{ label: 'names = ["Ada", "Lin", "Sam"]', detail: 'A Python list with three items.' }] } },
    { caption: 'For each name in names, print the current name. Python does this once per item.', board: { title: 'Read the loop out loud.', entries: [{ label: 'for name in names:', detail: 'Take the next item in the list.' }, { label: '    print(name)', detail: 'Run the indented instruction.' }] } },
    { caption: 'The first pass prints Ada. The second prints Lin. The third prints Sam.', board: { title: 'Follow each pass.', entries: [{ label: 'Ada', detail: 'First pass' }, { label: 'Lin', detail: 'Second pass' }, { label: 'Sam', detail: 'Third pass' }] } },
    { caption: 'When no names remain, the loop ends. What would happen if you added one more name?', board: { title: 'Your turn: add a fourth name.', entries: [{ label: 'One more item → one more pass', detail: 'The instruction stays the same. The list decides how often it runs.' }] } },
  ] },
  { id: 'business', topic: 'Business', prompt: 'How does a business make a profit margin?', type: 'steps', steps: [
    { caption: 'Imagine a shop earns 100 dollars in revenue and has 70 dollars in total costs.', board: { title: 'Start with what comes in and goes out.', entries: [{ label: 'Revenue: $100', detail: 'Money earned from sales.' }, { label: 'Total costs: $70', detail: 'All costs in this simplified example.' }] } },
    { caption: 'Profit is revenue minus total costs. One hundred minus seventy leaves thirty dollars.', board: { title: 'What is left over?', entries: [{ label: '$100 − $70 = $30', detail: 'Profit = revenue − total costs.' }] } },
    { caption: 'Divide profit by revenue, then multiply by one hundred. Thirty over one hundred gives thirty percent.', board: { title: 'Turn profit into a percentage.', entries: [{ label: '($30 ÷ $100) × 100 = 30%', detail: 'Profit margin = profit ÷ revenue × 100.' }] } },
    { caption: 'If costs rose to 80 dollars while revenue stayed the same, the margin would fall to 20 percent.', board: { title: 'Now change one thing.', entries: [{ label: '$100 − $80 = $20', detail: 'Higher costs leave less profit.' }, { label: '20% margin', detail: 'Your turn: what if costs fell to $60?' }] } },
  ] },
  { id: 'science', topic: 'Science & math', prompt: 'Why does Jupiter take about 12 years to orbit?', type: 'concept_map', steps: [
    { caption: 'Jupiter is much farther from the Sun than Earth: about 5.2 times Earth’s orbital distance.', board: { title: 'A much bigger journey.', entries: [{ label: 'Earth', detail: 'About 1 astronomical unit from the Sun.' }, { label: 'Jupiter', detail: 'About 5.2 astronomical units from the Sun.' }] } },
    { caption: 'A more distant orbit has a longer path and a lower average orbital speed.', board: { title: 'Two reasons for a longer year.', entries: [{ label: 'Longer path', detail: 'A larger orbit covers more distance.' }, { label: 'Lower speed', detail: 'Gravity is weaker farther from the Sun.' }] } },
    { caption: 'Kepler’s third law relates period to distance. In years and astronomical units, period squared is approximately distance cubed.', board: { title: 'Kepler connects distance and time.', entries: [{ label: 'T² ≈ a³', detail: 'T: period in Earth years. a: orbital size in AU.' }, { label: '√(5.2³) ≈ 11.9', detail: 'About 12 Earth years per orbit.' }] } },
    { caption: 'A year is one orbit around the Sun. Your turn: would a planet farther away usually have a longer or shorter year?', board: { title: 'A year depends on where you are.', entries: [{ label: 'Earth: 1 year', detail: 'One orbit at about 1 AU.' }, { label: 'Jupiter: about 12 years', detail: 'One orbit at about 5.2 AU.' }] } },
  ] },
  { id: 'materials', topic: 'Your materials', prompt: 'Turn a page of notes into a lesson.', type: 'steps', steps: [
    { caption: 'This sample note describes active recall: trying to retrieve an idea before looking at the answer.', board: { title: 'Start with a sample note.', entries: [{ label: 'Active recall', detail: 'Retrieve a concept from memory before checking your notes.' }] } },
    { caption: 'Break the idea into a small routine. Read a section, close the notes, and explain it in your own words.', board: { title: 'Turn a paragraph into a routine.', entries: [{ label: 'Read', detail: 'Choose one short section.' }, { label: 'Close', detail: 'Put the notes out of view.' }] } },
    { caption: 'Try to recall the idea, then reopen your notes to check and correct your explanation.', board: { title: 'Practice the missing step.', entries: [{ label: 'Recall', detail: 'Explain the main idea without looking.' }, { label: 'Check', detail: 'Compare your explanation with the notes.' }] } },
    { caption: 'Your turn: close this example and explain what active recall means in one sentence.', board: { title: 'Make the lesson yours.', entries: [{ label: 'Explain → check → repeat', detail: 'A simple routine for working through your own material.' }] } },
  ] },
];
