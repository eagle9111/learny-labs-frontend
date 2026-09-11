'use client';

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { JsonChartRendererProps } from './types/chart.types';
import { useChartRenderer } from './hooks/useChartRenderer';
import styles from './JsonChartRenderer.module.css';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    payload?: {
      x?: number;
      y?: number;
      name?: string;
      value?: number;
    };
  }>;
  label?: string | number;
  isCartesian?: boolean;
}

const ChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, isCartesian }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];

  if (isCartesian && item.payload && typeof item.payload.x === 'number' && typeof item.payload.y === 'number') {
    return (
      <div className={styles.customTooltip}>
        <div className={styles.tooltipLabel}>{item.payload.name || 'Coordinate Point'}</div>
        <div className={styles.tooltipValue}>
          ({item.payload.x}, {item.payload.y})
        </div>
      </div>
    );
  }

  return (
    <div className={styles.customTooltip}>
      <div className={styles.tooltipLabel}>{item.name ?? String(label ?? '')}</div>
      <div className={styles.tooltipValue}>{String(item.value ?? '')}</div>
    </div>
  );
};

export const JsonChartRenderer: React.FC<JsonChartRendererProps> = ({ content, className }) => {
  const { isMounted, chartConfig, theme, palette } = useChartRenderer(content);

  if (!chartConfig) {
    return (
      <div className={styles.errorMessage}>
        Invalid chart data format. Could not render chart.
      </div>
    );
  }

  if (!isMounted) {
    return <div className={styles.chartWrapper} />;
  }

  const {
    type,
    title,
    xLabel,
    yLabel,
    cartesianData,
    categoricalData,
    xDomain,
    yDomain,
  } = chartConfig;

  const isMathType = type === 'cartesian' || type === 'scatter';
  const badgeClass = `${styles.chartBadge} ${isMathType ? styles.chartBadgeMath : ''}`;
  const containerClass = className ? `${styles.container} ${className}` : styles.container;
  const wrapperClass = `${styles.chartWrapper} ${isMathType ? styles.chartWrapperCartesian : ''}`;

  const hasZeroX = (xDomain?.[0] ?? -1) <= 0 && (xDomain?.[1] ?? 1) >= 0;
  const hasZeroY = (yDomain?.[0] ?? -1) <= 0 && (yDomain?.[1] ?? 1) >= 0;

  const tickStyle = { fill: theme.tickColor, fontSize: 11, fontFamily: 'var(--font-family-mono, monospace)' };
  const axisLineStyle = { stroke: theme.axisStroke };

  return (
    <div className={containerClass}>
      <div className={styles.chartHeader}>
        <h4 className={styles.chartTitle}>{title || (isMathType ? 'Cartesian Coordinate Plane' : 'Data Visualization')}</h4>
        <span className={badgeClass}>{type.toUpperCase()}</span>
      </div>

      <div className={wrapperClass}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'cartesian' && cartesianData ? (
            <LineChart data={cartesianData} margin={{ top: 16, right: 24, left: -10, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
              <XAxis
                type="number"
                dataKey="x"
                domain={xDomain ?? ['auto', 'auto']}
                tick={tickStyle}
                axisLine={hasZeroY ? false : axisLineStyle}
                tickLine={false}
                label={!hasZeroY && xLabel ? { value: xLabel, position: 'insideBottomRight', offset: -5, fill: theme.labelColor, fontSize: 12, fontWeight: 600 } : undefined}
              />
              <YAxis
                type="number"
                dataKey="y"
                domain={yDomain ?? ['auto', 'auto']}
                tick={tickStyle}
                axisLine={hasZeroX ? false : axisLineStyle}
                tickLine={false}
                width={32}
                label={!hasZeroX && yLabel ? { value: yLabel, position: 'insideTopLeft', offset: -10, fill: theme.labelColor, fontSize: 12, fontWeight: 600 } : undefined}
              />
              {hasZeroX && (
                <ReferenceLine
                  x={0}
                  stroke={theme.crosshairStroke}
                  strokeWidth={1.5}
                  label={{
                    value: yLabel || 'y',
                    position: 'top',
                    fill: theme.labelColor,
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: 'var(--font-family-sans, sans-serif)',
                    offset: 8,
                  }}
                />
              )}
              {hasZeroY && (
                <ReferenceLine
                  y={0}
                  stroke={theme.crosshairStroke}
                  strokeWidth={1.5}
                  label={{
                    value: xLabel || 'x',
                    position: 'right',
                    fill: theme.labelColor,
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: 'var(--font-family-sans, sans-serif)',
                    offset: 8,
                  }}
                />
              )}
              <Tooltip content={<ChartTooltip isCartesian />} />
              <Line
                type="monotone"
                dataKey="y"
                stroke={theme.primaryLine}
                strokeWidth={2.5}
                dot={{ r: 4.5, fill: theme.dotFill, stroke: theme.dotStroke, strokeWidth: 2 }}
                activeDot={{ r: 7.5, fill: theme.crosshairStroke, stroke: theme.dotStroke, strokeWidth: 2.5 }}
                isAnimationActive={false}
              />
            </LineChart>
          ) : type === 'scatter' && cartesianData ? (
            <ScatterChart margin={{ top: 16, right: 24, left: -10, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
              <XAxis
                type="number"
                dataKey="x"
                domain={xDomain ?? ['auto', 'auto']}
                tick={tickStyle}
                axisLine={hasZeroY ? false : axisLineStyle}
                tickLine={false}
                label={!hasZeroY && xLabel ? { value: xLabel, position: 'insideBottomRight', offset: -5, fill: theme.labelColor, fontSize: 12, fontWeight: 600 } : undefined}
              />
              <YAxis
                type="number"
                dataKey="y"
                domain={yDomain ?? ['auto', 'auto']}
                tick={tickStyle}
                axisLine={hasZeroX ? false : axisLineStyle}
                tickLine={false}
                width={32}
                label={!hasZeroX && yLabel ? { value: yLabel, position: 'insideTopLeft', offset: -10, fill: theme.labelColor, fontSize: 12, fontWeight: 600 } : undefined}
              />
              {hasZeroX && (
                <ReferenceLine
                  x={0}
                  stroke={theme.crosshairStroke}
                  strokeWidth={1.5}
                  label={{
                    value: yLabel || 'y',
                    position: 'top',
                    fill: theme.labelColor,
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: 'var(--font-family-sans, sans-serif)',
                    offset: 8,
                  }}
                />
              )}
              {hasZeroY && (
                <ReferenceLine
                  y={0}
                  stroke={theme.crosshairStroke}
                  strokeWidth={1.5}
                  label={{
                    value: xLabel || 'x',
                    position: 'right',
                    fill: theme.labelColor,
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: 'var(--font-family-sans, sans-serif)',
                    offset: 8,
                  }}
                />
              )}
              <Tooltip content={<ChartTooltip isCartesian />} />
              <Scatter
                name="Points"
                data={cartesianData}
                fill={theme.primaryLine}
                isAnimationActive={false}
              />
            </ScatterChart>
          ) : type === 'bar' && categoricalData ? (
            <BarChart data={categoricalData} margin={{ top: 14, right: 16, left: -14, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.gridStroke} />
              <XAxis dataKey="name" tick={tickStyle} axisLine={axisLineStyle} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={32} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" fill={theme.palette[1]} radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          ) : type === 'area' && categoricalData ? (
            <AreaChart data={categoricalData} margin={{ top: 14, right: 16, left: -14, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
              <XAxis dataKey="name" tick={tickStyle} axisLine={axisLineStyle} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={32} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke={theme.primaryAreaStroke}
                fill={theme.primaryAreaFill}
                strokeWidth={2.5}
                dot={{ r: 4, fill: theme.primaryAreaStroke, stroke: theme.dotStroke, strokeWidth: 2 }}
                activeDot={{ r: 7 }}
                isAnimationActive={false}
              />
            </AreaChart>
          ) : type === 'pie' && categoricalData ? (
            <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <Pie
                data={categoricalData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: { name?: string; percent?: number }) =>
                  percent !== undefined ? `${name ?? ''} ${(percent * 100).toFixed(0)}%` : (name ?? '')
                }
                outerRadius={85}
                dataKey="value"
                isAnimationActive={false}
              >
                {categoricalData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={palette[index % palette.length]} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '0.75rem' }} />
            </PieChart>
          ) : (
            <LineChart data={categoricalData ?? []} margin={{ top: 14, right: 16, left: -14, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.gridStroke} />
              <XAxis dataKey="name" tick={tickStyle} axisLine={axisLineStyle} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={32} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke={theme.palette[1]}
                strokeWidth={2.5}
                dot={{ r: 4, fill: theme.palette[1], strokeWidth: 2, stroke: theme.dotStroke }}
                activeDot={{ r: 7 }}
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );

};

