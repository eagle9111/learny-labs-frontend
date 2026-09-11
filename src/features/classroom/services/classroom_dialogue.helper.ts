/**
 * Classroom Dialogue Helper
 * Provides localized synthetic prompt instructions for session initiation and session resumption.
 * Strictly adheres to supported Learny Labs languages: English, Spanish, French, German, Arabic.
 */

export const getSessionStartPrompt = (language?: string): string => {
  const lang = (language || 'english').toLowerCase();

  if (lang.startsWith('ar') || lang === 'arabic') {
    return '[SESSION_START: عرّف عن نفسك بحفاوة باللغة العربية كمعلم Learny Labs، ورحب بالطالب، وحدد هدف درس اليوم، وضع ملاحظة ترحيبية أولى على السبورة، واطرح سؤالاً افتتاحياً باللغة العربية]';
  }
  if (lang.startsWith('es') || lang === 'spanish') {
    return '[SESSION_START: Preséntate cálidamente en español como tutor de Learny Labs, da la bienvenida al estudiante, establece el objetivo de la lección de hoy, coloca una nota inicial de bienvenida en la pizarra y formula una pregunta de apertura en español]';
  }
  if (lang.startsWith('fr') || lang === 'french') {
    return "[SESSION_START: Présentez-vous chaleureusement en français en tant que tuteur Learny Labs, accueillez l'élève, énoncez l'objectif de la leçon d'aujourd'hui, ajoutez une note de bienvenue sur le tableau et posez une question d'ouverture en français]";
  }
  if (lang.startsWith('de') || lang === 'german') {
    return '[SESSION_START: Stelle dich herzlich auf Deutsch als Learny Labs Tutor vor, heiße die Schülerin/den Schüler willkommen, nenne das heutige Lernziel, erstelle eine Willkommensnotiz an der Tafel und stelle eine Einstiegsfrage auf Deutsch]';
  }
  return "[SESSION_START: Introduce yourself warmly in English as Learny Labs Tutor, welcome the student, state today's lesson goal, set up an initial welcoming note on the board, and ask an opening question in English]";
};

export const getSessionResumePrompt = (language?: string): string => {
  const lang = (language || 'english').toLowerCase();

  if (lang.startsWith('ar') || lang === 'arabic') {
    return '[SESSION_RESUME: رحب بالطالب بحرارة باللغة العربية كمعلم Learny Labs، ولخص بإيجاز أين توقفنا، واسأله كيف يود المتابعة اليوم]';
  }
  if (lang.startsWith('es') || lang === 'spanish') {
    return '[SESSION_RESUME: Da la bienvenida de nuevo cálidamente en español como tutor de Learny Labs, resume brevemente dónde lo dejamos y pregunta cómo desea continuar hoy]';
  }
  if (lang.startsWith('fr') || lang === 'french') {
    return "[SESSION_RESUME: Accueillez chaleureusement l'élève en français en tant que tuteur Learny Labs, résumez brièvement où nous nous sommes arrêtés et demandez comment il souhaite poursuivre]";
  }
  if (lang.startsWith('de') || lang === 'german') {
    return '[SESSION_RESUME: Heiße die Schülerin/den Schüler herzlich auf Deutsch als Learny Labs Tutor willkommen, fasse kurz zusammen, wo wir aufgehört haben, und frage, wie es heute weitergehen soll]';
  }
  return '[SESSION_RESUME: Welcome the student back warmly in English as Learny Labs Tutor, briefly recap where we left off, and ask how they want to proceed today]';
};
