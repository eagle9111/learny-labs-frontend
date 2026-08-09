import { Atom, Calculator, Code, FlaskConical, Globe, BookOpen } from 'lucide-react';

export const getSubjectIcon = (name: string, subject?: string) => {
  const text = `${name} ${subject || ''}`.toLowerCase();
  if (text.includes('physics') || text.includes('science') || text.includes('atom')) return Atom;
  if (text.includes('math') || text.includes('calc') || text.includes('algebra') || text.includes('3ala')) return Calculator;
  if (text.includes('code') || text.includes('prog') || text.includes('tech') || text.includes('dev')) return Code;
  if (text.includes('chem') || text.includes('bio')) return FlaskConical;
  if (text.includes('lang') || text.includes('english') || text.includes('french') || text.includes('span')) return Globe;
  return BookOpen;
};

export const getLanguageLabel = (lang?: string): string => {
  if (!lang) return 'ENGLISH';
  const lower = lang.toLowerCase();
  if (lower.includes('spanish')) return 'SPANISH';
  if (lower.includes('french')) return 'FRENCH';
  if (lower.includes('german')) return 'GERMAN';
  if (lower.includes('arabic')) return 'ARABIC';
  return 'ENGLISH';
};

export const getTimeAgo = (dateStr?: string): string => {
  if (!dateStr) return 'Recently';
  const date = new Date(dateStr);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (isNaN(date.getTime())) return 'Recently';
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export const getThemeClass = (name: string, subject: string | undefined, styleMap: Record<string, string>): string => {
  const text = `${name} ${subject || ''}`.toLowerCase();

  if (text.includes('physics') || text.includes('atom') || text.includes('science')) {
    return styleMap.themeBlue || '';
  }
  if (text.includes('math') || text.includes('calc') || text.includes('3ala')) {
    return styleMap.themeEmerald || '';
  }
  if (text.includes('code') || text.includes('dev') || text.includes('tech')) {
    return styleMap.themeCyan || '';
  }
  if (text.includes('chem') || text.includes('bio')) {
    return styleMap.themePurple || '';
  }
  if (text.includes('market') || text.includes('biz')) {
    return styleMap.themeAmber || '';
  }

  // Hash fallback
  const themeClasses = [
    styleMap.themeBlue,
    styleMap.themeEmerald,
    styleMap.themePurple,
    styleMap.themeAmber,
    styleMap.themeRose,
    styleMap.themeCyan,
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % themeClasses.length;
  return themeClasses[index] || styleMap.themeBlue || '';
};
