import { describe, it, expect } from 'vitest';
import { normalizeChartData } from '../utils/chartNormalizer';

describe('Chart Data Normalizer', () => {
  it('correctly normalizes 4-quadrant Cartesian math points for GCSE quadratic graphs', () => {
    const raw = JSON.stringify({
      type: 'cartesian',
      title: 'y = x^2 + 2x - 1',
      x_label: 'x',
      y_label: 'y',
      data: [
        { x: -3, y: 2 },
        { x: -2, y: -1 },
        { x: -1, y: -2 },
        { x: 0, y: -1 },
        { x: 1, y: 2 },
        { x: 2, y: 7 },
      ],
    });

    const result = normalizeChartData(raw);
    expect(result).not.toBeNull();
    expect(result?.type).toBe('cartesian');
    expect(result?.title).toBe('y = x^2 + 2x - 1');
    expect(result?.hasNegativeX).toBe(true);
    expect(result?.hasNegativeY).toBe(true);
    expect(result?.cartesianData).toHaveLength(6);
    expect(result?.cartesianData?.[0]).toEqual({ x: -3, y: 2, name: '(-3, 2)' });
    expect(result?.cartesianData?.[2]).toEqual({ x: -1, y: -2, name: '(-1, -2)' });
    expect(result?.cartesianData?.[5]).toEqual({ x: 2, y: 7, name: '(2, 7)' });
  });

  it('auto-detects cartesian type when data contains numeric x and y points', () => {
    const raw = {
      data: [
        { x: 1, y: 5 },
        { x: -2, y: 4 },
      ],
    };

    const result = normalizeChartData(raw);
    expect(result).not.toBeNull();
    expect(result?.type).toBe('cartesian');
    expect(result?.cartesianData?.[0].x).toBe(-2); // Sorted ascending
    expect(result?.cartesianData?.[1].x).toBe(1);
  });

  it('normalizes scatter plot chart data', () => {
    const raw = JSON.stringify({
      chart_type: 'scatter',
      title: 'Experimental Points',
      data: [
        { x: 0, y: 0 },
        { x: 5, y: 10 },
      ],
    });

    const result = normalizeChartData(raw);
    expect(result?.type).toBe('scatter');
    expect(result?.title).toBe('Experimental Points');
    expect(result?.cartesianData).toHaveLength(2);
  });

  it('normalizes categorical bar, area, line, and pie chart formats', () => {
    const barData = {
      type: 'bar',
      data: [
        { name: 'A', value: 10 },
        { name: 'B', value: 20 },
      ],
    };
    const barResult = normalizeChartData(barData);
    expect(barResult?.type).toBe('bar');
    expect(barResult?.categoricalData).toEqual([
      { name: 'A', value: 10 },
      { name: 'B', value: 20 },
    ]);

    const areaData = {
      type: 'area',
      labels: ['Jan', 'Feb'],
      datasets: [{ data: [100, 200] }],
    };
    const areaResult = normalizeChartData(areaData);
    expect(areaResult?.type).toBe('area');
    expect(areaResult?.categoricalData).toEqual([
      { name: 'Jan', value: 100 },
      { name: 'Feb', value: 200 },
    ]);

    const pieData = {
      type: 'pie',
      data: [{ name: 'Passed', value: 85 }, { name: 'Failed', value: 15 }],
    };
    const pieResult = normalizeChartData(pieData);
    expect(pieResult?.type).toBe('pie');
  });

  it('repairs markdown code fences and cleans json strings', () => {
    const fenced = '```json\n{"type": "bar", "data": [{"name": "Test", "value": 42}]}\n```';
    const result = normalizeChartData(fenced);
    expect(result?.type).toBe('bar');
    expect(result?.categoricalData?.[0].value).toBe(42);
  });

  it('returns null for invalid non-chart content', () => {
    expect(normalizeChartData(null)).toBeNull();
    expect(normalizeChartData('')).toBeNull();
    expect(normalizeChartData('invalid not json string')).toBeNull();
  });
});
