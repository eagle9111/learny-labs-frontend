export enum CodeLanguage {
  HTML = 'html',
  JAVASCRIPT = 'javascript',
  TYPESCRIPT = 'typescript',
  PYTHON = 'python',
  CSS = 'css',
  SQL = 'sql',
  JSON = 'json',
  REACT = 'react',
  XML = 'xml',
}

export enum CodeViewMode {
  PREVIEW = 'preview',
  CODE = 'code',
  SPLIT = 'split',
}

export enum CodeContainerMode {
  COMPACT = 'compact',
  PREVIEW = 'preview',
  FULL = 'full',
}

export interface CodeNodePayload {
  title: string;
  language: string;
  code: string;
  css?: string;
  js?: string;
  description?: string;
  editable?: boolean;
}

export interface CodeNodeRendererProps {
  content: string;
  preferPreview?: boolean;
  simulationView?: boolean;
  onRuntimeStatus?: (status: 'loading' | 'running' | 'error') => void;
  mode?: 'compact' | 'preview' | 'full';
}
