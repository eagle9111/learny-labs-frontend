/**
 * Classroom Dialogue Helper
 * Provides localized synthetic prompt instructions for session initiation and session resumption.
 * Strictly adheres to supported Learny Labs languages: English, Spanish, French, German, Arabic.
 */

export const getSessionStartPrompt = (language?: string): string => {
  const lang = (language || 'english').toLowerCase();

  if (lang.startsWith('ar') || lang === 'arabic') {
    return '[SESSION_START: عرّف عن نفسك بحفاوة باللغة العربية كمعلم ومساعد شخصي في Learny Labs باختصار شديد (25 إلى 35 كلمة). رحب بالطالب، وقدم فكرة الدرس بجملة واحدة، واسأله بأي جزء يود البدء. ضع بطاقة تمهيدية واحدة فقط على السبورة. لا تلقِ محاضرة طويلة ولا تطرح اختبارات في البداية]';
  }
  if (lang.startsWith('es') || lang === 'spanish') {
    return '[SESSION_START: Preséntate cálidamente en español como tutor personal de Learny Labs de manera muy breve (25 a 35 palabras). Da la bienvenida al estudiante, presenta el tema en una frase y pregunta con qué desea comenzar. Coloca como máximo una tarjeta de resumen. No des una clase larga ni pongas cuestionarios en el turno 1]';
  }
  if (lang.startsWith('fr') || lang === 'french') {
    return "[SESSION_START: Présentez-vous chaleureusement en français en tant que tuteur personnel Learny Labs très brièvement (25 à 35 mots). Accueillez l'élève, introduisez le sujet en une phrase et demandez par quoi commencer. Placez au maximum une fiche de résumé. Ne donnez pas un long cours ni de quiz au tour 1]";
  }
  if (lang.startsWith('de') || lang === 'german') {
    return '[SESSION_START: Stelle dich herzlich auf Deutsch als persönlicher Learny Labs Tutor sehr kurz vor (25 bis 35 Wörter). Heiße die Schülerin/den Schüler willkommen, stelle das Thema in einem Satz vor und frage, womit ihr beginnen sollt. Platziere maximal eine Übersichtskarte. Halte keinen langen Vortrag und stelle keine Tests in Runde 1]';
  }
  return "[SESSION_START: Introduce yourself warmly in English as Learny Labs Tutor and personal tutor in strictly 25 to 35 words. Welcome the student, introduce the topic in one sentence, and ask how they'd like to start. Place at most one introductory summary card. Do not give a long lecture or create quizzes on turn 1]";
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
