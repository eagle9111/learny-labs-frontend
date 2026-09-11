import { describe, it, expect } from 'vitest';
import { getSessionStartPrompt, getSessionResumePrompt } from '../classroom_dialogue.helper';

describe('classroom_dialogue.helper unit tests', () => {
  it('generates English prompts by default and for English language', () => {
    const startDefault = getSessionStartPrompt();
    expect(startDefault).toContain('[SESSION_START:');
    expect(startDefault).toContain('Introduce yourself warmly in English as Learny Labs Tutor');

    const startEn = getSessionStartPrompt('english');
    expect(startEn).toContain('[SESSION_START:');
    expect(startEn).toContain('Introduce yourself warmly in English');

    const resumeEn = getSessionResumePrompt('en-US');
    expect(resumeEn).toContain('[SESSION_RESUME:');
    expect(resumeEn).toContain('Welcome the student back warmly in English');
  });

  it('generates Arabic prompt for arabic and ar codes', () => {
    const startAr = getSessionStartPrompt('arabic');
    expect(startAr).toContain('[SESSION_START:');
    expect(startAr).toContain('عرّف عن نفسك بحفاوة باللغة العربية');

    const resumeAr = getSessionResumePrompt('ar-SA');
    expect(resumeAr).toContain('[SESSION_RESUME:');
    expect(resumeAr).toContain('رحب بالطالب بحرارة باللغة العربية');
  });

  it('generates Spanish prompt for spanish and es codes', () => {
    const startEs = getSessionStartPrompt('spanish');
    expect(startEs).toContain('[SESSION_START:');
    expect(startEs).toContain('Preséntate cálidamente en español');

    const resumeEs = getSessionResumePrompt('es-ES');
    expect(resumeEs).toContain('[SESSION_RESUME:');
    expect(resumeEs).toContain('Da la bienvenida de nuevo cálidamente en español');
  });

  it('generates French prompt for french and fr codes', () => {
    const startFr = getSessionStartPrompt('french');
    expect(startFr).toContain('[SESSION_START:');
    expect(startFr).toContain('Présentez-vous chaleureusement en français');

    const resumeFr = getSessionResumePrompt('fr-FR');
    expect(resumeFr).toContain('[SESSION_RESUME:');
    expect(resumeFr).toContain("Accueillez chaleureusement l'élève en français");
  });

  it('generates German prompt for german and de codes', () => {
    const startDe = getSessionStartPrompt('german');
    expect(startDe).toContain('[SESSION_START:');
    expect(startDe).toContain('Stelle dich herzlich auf Deutsch');

    const resumeDe = getSessionResumePrompt('de-DE');
    expect(resumeDe).toContain('[SESSION_RESUME:');
    expect(resumeDe).toContain('Heiße die Schülerin/den Schüler herzlich auf Deutsch');
  });
});
