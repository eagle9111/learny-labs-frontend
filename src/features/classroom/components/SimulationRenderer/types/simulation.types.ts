export type SimulationControlType =
  | 'slider'
  | 'button'
  | 'action'
  | 'switch'
  | 'toggle'
  | 'radio'
  | 'select'
  | 'stepper';

export interface SimulationControlParam {
  name: string;
  key: string;
  type?: SimulationControlType;
  min?: number;
  max?: number;
  default?: number | boolean | string;
  step?: number;
  unit?: string;
  options?: (string | { label: string; value: string })[];
}

export interface SimulationPayload {
  title: string;
  simulation_type: 'physics' | 'math_graph' | 'algorithm' | 'chemistry' | 'waves' | 'custom_canvas' | string;
  description: string;
  code?: string;
  parameters_json?: string;
}

export interface SimulationRendererProps {
  content: string;
  mode?: 'compact' | 'preview' | 'full';
  itemId?: string;
  tutorEnabled?: boolean;
  onRuntimeStatus?: (status: 'loading' | 'running' | 'error') => void;
  onRemove?: () => void;
}

export type SimulationParamValue = number | boolean | string;

export interface SimulationLessonState {
  phase: string;
  explanation: string;
  metrics: Record<string, string | number>;
  progress?: number;
  total?: number;
  complete: boolean;
}

export interface SimulationIframeMessage {
  type: 'INIT' | 'UPDATE_PARAMS' | 'ACTION' | 'SET_PLAYING' | 'RESET';
  code?: string;
  params?: Record<string, SimulationParamValue>;
  action?: string;
  isPlaying?: boolean;
  stepAction?: string;
}
