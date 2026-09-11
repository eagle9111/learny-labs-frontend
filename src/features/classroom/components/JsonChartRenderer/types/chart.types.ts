export type ChartType = 'cartesian' | 'line' | 'bar' | 'pie' | 'area' | 'scatter';

export interface CartesianPoint {
  x: number;
  y: number;
  name: string;
}

export interface CategoricalPoint {
  name: string;
  value: number;
}

export interface NormalizedChartData {
  type: ChartType;
  title?: string;
  xLabel?: string;
  yLabel?: string;
  cartesianData?: CartesianPoint[];
  categoricalData?: CategoricalPoint[];
  xDomain?: [number, number];
  yDomain?: [number, number];
  hasNegativeX?: boolean;
  hasNegativeY?: boolean;
}

export interface JsonChartRendererProps {
  content: string | unknown;
  className?: string;
}

export interface ChartThemeTokens {
  gridStroke: string;
  axisStroke: string;
  crosshairStroke: string;
  tickColor: string;
  labelColor: string;
  primaryLine: string;
  primaryAreaStroke: string;
  primaryAreaFill: string;
  dotFill: string;
  dotStroke: string;
  palette: string[];
}

