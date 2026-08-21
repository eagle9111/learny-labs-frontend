import React, { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import styles from './JsonChartRenderer.module.css';

interface JsonChartRendererProps {
  content: string;
}

interface ChartData {
  type: 'bar' | 'line' | 'pie';
  data: Array<{ name: string; value: number }>;
}

const COLORS = ['#4f46e5', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];

function normalizeChartContent(raw: string): ChartData | null {
  if (!raw || typeof raw !== 'string') return null;

  let clean = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  let parsed: unknown = null;
  let curr = clean;
  while (curr.length > 5) {
    try {
      parsed = JSON.parse(curr);
      break;
    } catch {
      curr = curr.slice(0, -1);
    }
  }

  if (!parsed || typeof parsed !== 'object') return null;

  const obj = parsed as Record<string, unknown>;
  const rawType = String(obj.type || obj.chart_type || 'bar').toLowerCase();
  const type: 'bar' | 'line' | 'pie' = ['bar', 'line', 'pie'].includes(rawType)
    ? (rawType as 'bar' | 'line' | 'pie')
    : 'bar';

  // Format 1: { data: [{ name: "...", value: 10 }] }
  if (Array.isArray(obj.data) && obj.data.length > 0) {
    const data = (obj.data as Record<string, unknown>[]).map((d) => ({
      name: String(d.name ?? d.label ?? d.x ?? ''),
      value: typeof d.value === 'number' ? d.value : Number(d.value ?? d.y ?? 0) || 0,
    }));
    return { type, data };
  }

  // Format 2: { labels: ["A", "B"], datasets: [{ data: [1, 2] }] }
  if (Array.isArray(obj.labels) && Array.isArray(obj.datasets) && obj.datasets.length > 0) {
    const firstDs = obj.datasets[0] as Record<string, unknown>;
    const rawValues = Array.isArray(firstDs.data) ? firstDs.data : [];
    const data = obj.labels.map((lbl, idx) => ({
      name: String(lbl ?? ''),
      value: typeof rawValues[idx] === 'number' ? (rawValues[idx] as number) : Number(rawValues[idx] ?? 0) || 0,
    }));
    return { type, data };
  }

  return null;
}

export const JsonChartRenderer: React.FC<JsonChartRendererProps> = ({ content }) => {
  const chartConfig = useMemo<ChartData | null>(() => {
    return normalizeChartContent(content);
  }, [content]);

  if (!chartConfig) {
    return (
      <div className={styles.errorMessage}>
        Invalid chart data format. Could not render chart.
      </div>
    );
  }

  const { type, data } = chartConfig;

  return (
    <div className={styles.chartWrapper}>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'bar' ? (
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={{ stroke: '#9ca3af' }} tickLine={false} />
            <YAxis tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
          </BarChart>
        ) : type === 'line' ? (
          <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={{ stroke: '#9ca3af' }} tickLine={false} />
            <YAxis tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#ec4899" strokeWidth={3} dot={{ r: 4, fill: '#ec4899', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
          </LineChart>
        ) : (
          <PieChart margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => percent !== undefined ? `${name} ${(percent * 100).toFixed(0)}%` : name}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};
