import { ChartType, CartesianPoint, CategoricalPoint, NormalizedChartData } from '../types/chart.types';

const TYPE_MAP: Record<string, ChartType> = {
  cartesian: 'cartesian',
  math: 'cartesian',
  coordinate: 'cartesian',
  coordinates: 'cartesian',
  function: 'cartesian',
  plot: 'cartesian',
  scatter: 'scatter',
  scatter_plot: 'scatter',
  line: 'line',
  bar: 'bar',
  column: 'bar',
  pie: 'pie',
  donut: 'pie',
  area: 'area',
};

function safeParseJson(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'object') {
    return raw as Record<string, unknown>;
  }

  if (typeof raw === 'string') {
    let clean = raw.trim();
    clean = clean.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    // 1. Direct parse
    try {
      const parsed = JSON.parse(clean);
      if (typeof parsed === 'object' && parsed !== null) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // 2. Truncation repair loop
      let curr = clean;
      while (curr.length > 5) {
        try {
          const parsed = JSON.parse(curr);
          if (typeof parsed === 'object' && parsed !== null) {
            return parsed as Record<string, unknown>;
          }
          break;
        } catch {
          curr = curr.slice(0, -1);
        }
      }
    }
  }

  return null;
}

export function normalizeChartData(raw: unknown): NormalizedChartData | null {
  const obj = safeParseJson(raw);
  if (!obj) return null;

  const rawType = String(obj.type || obj.chart_type || '').toLowerCase().trim();
  let chartType: ChartType = TYPE_MAP[rawType] || 'line';

  const title = typeof obj.title === 'string' ? obj.title : undefined;
  const xLabel = typeof (obj.x_label ?? obj.xAxisLabel) === 'string' ? String(obj.x_label ?? obj.xAxisLabel) : undefined;
  const yLabel = typeof (obj.y_label ?? obj.yAxisLabel) === 'string' ? String(obj.y_label ?? obj.yAxisLabel) : undefined;

  // Check if data is Cartesian / numeric (x, y) coordinates
  if (Array.isArray(obj.data) && obj.data.length > 0) {
    const first = obj.data[0] as Record<string, unknown>;
    const hasCoordinates = typeof first === 'object' && first !== null && ('x' in first || 'y' in first);

    if (hasCoordinates) {
      const cartesianData: CartesianPoint[] = [];
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (const item of obj.data as Record<string, unknown>[]) {
        if (!item || typeof item !== 'object') continue;
        const xNum = typeof item.x === 'number' ? item.x : Number(item.x ?? 0);
        const yNum = typeof item.y === 'number' ? item.y : Number(item.y ?? 0);
        const safeX = Number.isFinite(xNum) ? xNum : 0;
        const safeY = Number.isFinite(yNum) ? yNum : 0;

        minX = Math.min(minX, safeX);
        maxX = Math.max(maxX, safeX);
        minY = Math.min(minY, safeY);
        maxY = Math.max(maxY, safeY);

        cartesianData.push({
          x: safeX,
          y: safeY,
          name: String(item.name ?? item.label ?? `(${safeX}, ${safeY})`),
        });
      }

      // Sort points by x ascending for smooth line/curve plotting
      cartesianData.sort((a, b) => a.x - b.x);

      // If user did not explicitly specify another type, choose cartesian
      if (!rawType || rawType === 'line') {
        chartType = 'cartesian';
      }

      const padX = Math.max(1, Math.ceil((maxX - minX) * 0.15));
      const padY = Math.max(1, Math.ceil((maxY - minY) * 0.15));
      const xDomain: [number, number] = [Math.floor(minX - padX), Math.ceil(maxX + padX)];
      const yDomain: [number, number] = [Math.floor(minY - padY), Math.ceil(maxY + padY)];

      return {
        type: chartType,
        title,
        xLabel: xLabel ?? 'x',
        yLabel: yLabel ?? 'y',
        cartesianData,
        xDomain,
        yDomain,
        hasNegativeX: minX < 0,
        hasNegativeY: minY < 0,
      };
    }

    // Format: categorical [{ name: "A", value: 10 }]
    const categoricalData: CategoricalPoint[] = (obj.data as Record<string, unknown>[]).map((d) => ({
      name: String(d.name ?? d.label ?? d.x ?? ''),
      value: typeof d.value === 'number' ? d.value : Number(d.value ?? d.y ?? 0) || 0,
    }));

    if (!rawType) {
      chartType = 'bar';
    }

    return {
      type: chartType,
      title,
      xLabel,
      yLabel,
      categoricalData,
    };
  }

  // Format: { labels: ["A", "B"], datasets: [{ data: [1, 2] }] }
  if (Array.isArray(obj.labels) && Array.isArray(obj.datasets) && obj.datasets.length > 0) {
    const firstDs = obj.datasets[0] as Record<string, unknown>;
    const rawValues = Array.isArray(firstDs.data) ? firstDs.data : [];
    const categoricalData: CategoricalPoint[] = obj.labels.map((lbl, idx) => ({
      name: String(lbl ?? ''),
      value: typeof rawValues[idx] === 'number' ? (rawValues[idx] as number) : Number(rawValues[idx] ?? 0) || 0,
    }));

    if (!rawType) {
      chartType = 'line';
    }

    return {
      type: chartType,
      title,
      xLabel,
      yLabel,
      categoricalData,
    };
  }

  return null;
}
