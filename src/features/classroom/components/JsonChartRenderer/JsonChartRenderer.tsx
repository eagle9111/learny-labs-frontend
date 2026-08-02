import React, { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface JsonChartRendererProps {
  content: string;
}

interface ChartData {
  type: 'bar' | 'line' | 'pie';
  data: Array<{ name: string; value: number }>;
}

const COLORS = ['#4f46e5', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];

export const JsonChartRenderer: React.FC<JsonChartRendererProps> = ({ content }) => {
  const chartConfig = useMemo<ChartData | null>(() => {
    try {
      const parsed = JSON.parse(content);
      if (['bar', 'line', 'pie'].includes(parsed.type) && Array.isArray(parsed.data)) {
        return parsed as ChartData;
      }
      return null;
    } catch (e) {
      console.error('Failed to parse json_chart content', e);
      return null;
    }
  }, [content]);

  if (!chartConfig) {
    return (
      <div style={{ color: '#ef4444', padding: '1rem', border: '1px solid #fca5a5', borderRadius: '8px', backgroundColor: '#fef2f2' }}>
        Invalid chart data format. Could not render chart.
      </div>
    );
  }

  const { type, data } = chartConfig;

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 220, maxHeight: 320 }}>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'bar' ? (
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={{ stroke: '#9ca3af' }} tickLine={false} />
            <YAxis tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            />
            <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
          </BarChart>
        ) : type === 'line' ? (
          <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={{ stroke: '#9ca3af' }} tickLine={false} />
            <YAxis tick={{ fill: '#4b5563', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            />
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
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};
