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
}

export type SimulationParamValue = number | boolean | string;

export interface SimulationIframeMessage {
  type: 'INIT' | 'UPDATE_PARAMS' | 'ACTION' | 'SET_PLAYING' | 'RESET' | 'RELOAD' | 'SET_AUTO_RELOAD';
  code?: string;
  params?: Record<string, SimulationParamValue>;
  action?: string;
  isPlaying?: boolean;
  autoReload?: boolean;
}
