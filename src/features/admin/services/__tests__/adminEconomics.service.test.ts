import { describe, it, expect } from 'vitest';
import { adminEconomicsService, MODEL_PRESETS } from '../adminEconomics.service';
import { AdminSessionEconomicsItem, ModelPresetKey } from '../../interfaces/adminEconomics.interface';

describe('adminEconomicsService', () => {
  const mockItem: AdminSessionEconomicsItem = {
    id: 'test-session-123',
    name: 'Introduction to Calculus',
    user_email: 'student@learny.com',
    time_consumed_minutes: 30,
    input_tokens: 10000,
    output_tokens: 2000,
    total_tokens: 12000,
    tokens_cost: 0,
    expected_session_value: 0,
    net_margin: 0,
    is_profitable: false,
    created_at: '2026-09-13T10:00:00Z',
  };

  it('correctly recalculates an item under profitable conditions', () => {
    // 30 min session, full hour target = $1.00 -> benchmark value = $0.50
    // Input: 10,000 tokens @ $0.14/1M = $0.0014
    // Output: 2,000 tokens @ $0.28/1M = $0.00056
    // Tokens cost = $0.00196
    // Net margin = $0.50 - $0.00196 = +$0.49804 (profitable)
    const result = adminEconomicsService.recalculateItem(mockItem, 0.14, 0.28, 1.0);

    expect(result.tokens_cost).toBe(0.00196);
    expect(result.expected_session_value).toBe(0.5);
    expect(result.net_margin).toBe(0.498);
    expect(result.is_profitable).toBe(true);
  });

  it('correctly flags an item as loss-making when tokens cost exceeds benchmark session value', () => {
    // 6 min session (0.1 hours), full hour cost = $0.10 -> expected value = $0.01
    // High token consumption: 200,000 input tokens @ $5.00/1M = $1.00
    // 100,000 output tokens @ $10.00/1M = $1.00
    // Tokens cost = $2.00
    // Net margin = $0.01 - $2.00 = -$1.99 (loss)
    const heavyItem: AdminSessionEconomicsItem = {
      ...mockItem,
      time_consumed_minutes: 6,
      input_tokens: 200000,
      output_tokens: 100000,
      total_tokens: 300000,
    };

    const result = adminEconomicsService.recalculateItem(heavyItem, 5.0, 10.0, 0.1);

    expect(result.tokens_cost).toBe(2.0);
    expect(result.expected_session_value).toBe(0.01);
    expect(result.net_margin).toBe(-1.99);
    expect(result.is_profitable).toBe(false);
  });

  it('handles zero rates gracefully without crashing or returning NaN', () => {
    const result = adminEconomicsService.recalculateItem(mockItem, 0, 0, 0);

    expect(result.tokens_cost).toBe(0);
    expect(result.expected_session_value).toBe(0);
    expect(result.net_margin).toBe(0);
    expect(result.is_profitable).toBe(true);
  });

  it('formats currency cleanly for both micro-fractions and standard values', () => {
    expect(adminEconomicsService.formatCurrency(0)).toBe('$0.00');
    expect(adminEconomicsService.formatCurrency(1.5)).toBe('$1.5000');
    expect(adminEconomicsService.formatCurrency(0.000025)).toBe('$0.000025');
  });

  it('formats minutes into human readable strings', () => {
    expect(adminEconomicsService.formatMinutes(0.5)).toBe('30s');
    expect(adminEconomicsService.formatMinutes(15)).toBe('15m');
    expect(adminEconomicsService.formatMinutes(12.5)).toBe('12m 30s');
  });

  it('provides all expected model presets with non-negative rates', () => {
    expect(MODEL_PRESETS.length).toBeGreaterThanOrEqual(4);
    const deepseek = MODEL_PRESETS.find((p) => p.key === ModelPresetKey.DEEPSEEK_V3);
    expect(deepseek).toBeDefined();
    expect(deepseek?.inputCostPerM).toBe(0.14);
    expect(deepseek?.outputCostPerM).toBe(0.28);

    for (const preset of MODEL_PRESETS) {
      expect(preset.inputCostPerM).toBeGreaterThan(0);
      expect(preset.outputCostPerM).toBeGreaterThan(0);
      expect(preset.label).toBeTruthy();
    }
  });
});
