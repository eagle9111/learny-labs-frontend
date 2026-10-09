import { TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { AnalyzerOptionsResponse } from './project_details_api.service';

export interface SelectOption {
  value: string;
  label: string;
}

export class ProjectDetailsFormatterService {
  public static calculateTimePercent(consumedMinutes: number, maxMinutes: number): number {
    if (!maxMinutes || maxMinutes <= 0) return 0;
    return Math.min((consumedMinutes / maxMinutes) * 100, 100);
  }

  public static formatLabel(val?: string): string {
    if (!val) return '';
    return val
      .split(' ')
      .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
      .join(' ');
  }

  public static formatCurriculumLabel(val?: string, analyzerOptions?: AnalyzerOptionsResponse | null): string {
    if (!val) return 'Standard';
    if (analyzerOptions && analyzerOptions.curriculums) {
      const match = analyzerOptions.curriculums.find(
        (c) => (c.code || c.value || '').toLowerCase() === val.toLowerCase()
      );
      if (match) return match.label || match.name || match.code;
    }
    const map: Record<string, string> = {
      lb: 'Lebanon',
      us: 'United States',
      uk: 'United Kingdom',
      ib: 'International Baccalaureate',
      fr: 'France',
      ca: 'Canada',
      de: 'Germany',
      au: 'Australia',
      standard: 'Standard',
    };
    return map[val.toLowerCase()] || ProjectDetailsFormatterService.formatLabel(val);
  }

  public static getTutorPersonaOptions(backendOptions?: SessionOptions | null): SelectOption[] {
    if (backendOptions && backendOptions.personas && backendOptions.personas.length > 0) {
      return backendOptions.personas.map((item) => {
        if (typeof item === 'string') {
          return { value: item, label: item.charAt(0).toUpperCase() + item.slice(1) };
        }
        return { value: item.value, label: item.label };
      });
    }
    return Object.values(TutorPersona).map((val) => ({
      value: val,
      label: val.charAt(0).toUpperCase() + val.slice(1),
    }));
  }

  public static getTutorLanguageOptions(backendOptions?: SessionOptions | null): SelectOption[] {
    if (backendOptions && backendOptions.languages && backendOptions.languages.length > 0) {
      return backendOptions.languages.map((item) => {
        if (typeof item === 'string') {
          return { value: item, label: item.charAt(0).toUpperCase() + item.slice(1) };
        }
        return { value: item.value, label: item.label };
      });
    }
    return Object.values(TutorLanguage).map((val) => ({
      value: val,
      label: val.charAt(0).toUpperCase() + val.slice(1),
    }));
  }

  public static getPriorKnowledgeOptions(backendOptions?: SessionOptions | null): SelectOption[] {
    if (backendOptions && backendOptions.prior_knowledge && backendOptions.prior_knowledge.length > 0) {
      return backendOptions.prior_knowledge.map((item) => {
        if (typeof item === 'string') {
          return { value: item, label: item.charAt(0).toUpperCase() + item.slice(1) };
        }
        return { value: item.value, label: item.label };
      });
    }
    return Object.values(PriorKnowledgeLevel).map((val) => ({
      value: val,
      label: val.charAt(0).toUpperCase() + val.slice(1),
    }));
  }

  public static formatCurriculumOptions(analyzerOptions: AnalyzerOptionsResponse | null): SelectOption[] {
    if (!analyzerOptions || !analyzerOptions.curriculums) return [];
    return analyzerOptions.curriculums
      .filter((c) => {
        const code = (c.code || c.value || '').toLowerCase();
        const label = (c.label || c.name || '').toLowerCase();
        return code !== 'il' && code !== 'isr' && !label.includes('israel');
      })
      .map((c) => ({
        value: c.code || c.value || '',
        label: c.label || c.name || c.code,
      }));
  }

  public static parseReportList(text?: string): string[] {
    if (!text) return [];
    return text
      .split(/(?:\r?\n+|,|\s*[•]\s*|\s+[-*–—]\s+|\s+\d+[\.)]\s+)/)
      .map((item) => item.replace(/^(?:[-*•–—]|\d+[\.)])\s*/, '').trim())
      .filter((item) => {
        const lower = item.toLowerCase();
        return (
          item.length > 0 &&
          lower !== 'none' &&
          lower !== 'none.' &&
          lower !== 'none detected' &&
          lower !== 'none detected.' &&
          lower !== 'n/a' &&
          lower !== 'null' &&
          lower !== 'no' &&
          lower !== 'nil'
        );
      });
  }

  public static calculateQuizAccuracy(quizCorrect?: number, quizTotal?: number): number {
    if (!quizTotal || quizTotal <= 0) return 0;
    return Math.round(((quizCorrect || 0) / quizTotal) * 100);
  }
}
