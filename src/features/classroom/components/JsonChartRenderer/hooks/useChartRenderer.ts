import { useState, useEffect, useMemo } from 'react';
import { NormalizedChartData, ChartThemeTokens } from '../types/chart.types';
import { normalizeChartData } from '../utils/chartNormalizer';

export const LEARNY_CHART_THEME: ChartThemeTokens = {
  gridStroke: '#e2e8f0',
  axisStroke: '#cbd5e1',
  crosshairStroke: '#0f172a',
  tickColor: '#64748b',
  labelColor: '#0f172a',
  primaryLine: '#2563eb',
  primaryAreaStroke: '#2563eb',
  primaryAreaFill: 'rgba(37, 99, 235, 0.12)',
  dotFill: '#2563eb',
  dotStroke: '#ffffff',
  palette: [
    '#0f172a', // Primary slate black
    '#2563eb', // Electric blue accent
    '#10b981', // Emerald green
    '#f59e0b', // Amber warning
    '#8b5cf6', // Soft purple
    '#0284c7', // Sky cyan
    '#ec4899', // Clean rose
  ],
};

export function useChartRenderer(content: string | unknown) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const chartConfig = useMemo<NormalizedChartData | null>(() => {
    return normalizeChartData(content);
  }, [content]);

  return {
    isMounted,
    chartConfig,
    theme: LEARNY_CHART_THEME,
    palette: LEARNY_CHART_THEME.palette,
  };
}

