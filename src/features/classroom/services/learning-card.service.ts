export type LearningCardType = 'vocabulary' | 'timeline' | 'steps' | 'concept_map';
export interface LearningEntry { label: string; detail: string; }
export interface LearningCardData { title: string; entries: LearningEntry[]; }
export function isLearningCardType(type: string): type is LearningCardType {
  return ['vocabulary', 'timeline', 'steps', 'concept_map'].includes(type);
}
export function parseLearningCard(content: string): LearningCardData | null {
  try {
    const value: unknown = JSON.parse(content);
    if (!value || typeof value !== 'object' || !('title' in value) || typeof value.title !== 'string' || !('entries' in value) || !Array.isArray(value.entries) || value.entries.length === 0) return null;
    const entries: LearningEntry[] = [];
    for (const entry of value.entries) {
      if (!entry || typeof entry !== 'object' || !('label' in entry) || typeof entry.label !== 'string' || !('detail' in entry) || typeof entry.detail !== 'string') return null;
      entries.push({ label: entry.label, detail: entry.detail });
    }
    return { title: value.title, entries };
  } catch { return null; }
}
