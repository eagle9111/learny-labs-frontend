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

  public static getAgentModeOptions(): SelectOption[] {
    return [
      { value: 'normal', label: 'Normal' },
      { value: 'auto', label: 'Auto (Proactive Teacher)' }
    ];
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
    return analyzerOptions.curriculums.map((c) => ({
      value: c.code || c.value || '',
      label: c.label || c.name || c.code,
    }));
  }
}
