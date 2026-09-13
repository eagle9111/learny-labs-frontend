import { adminSessionApi } from '@/core/apis/adminSession.api';
import {
  AdminSessionEconomicsItem,
  AdminSessionEconomicsParams,
  AdminSessionEconomicsResponse,
  ModelPresetConfig,
  ModelPresetKey,
} from '../interfaces/adminEconomics.interface';

export const MODEL_PRESETS: ModelPresetConfig[] = [
  {
    key: ModelPresetKey.DEEPSEEK_V3,
    label: 'DeepSeek V3',
    provider: 'DeepSeek',
    inputCostPerM: 0.14,
    outputCostPerM: 0.28,
  },
  {
    key: ModelPresetKey.DEEPSEEK_R1,
    label: 'DeepSeek R1',
    provider: 'DeepSeek',
    inputCostPerM: 0.55,
    outputCostPerM: 2.19,
  },
  {
    key: ModelPresetKey.GPT_4O_MINI,
    label: 'GPT-4o mini',
    provider: 'OpenAI',
    inputCostPerM: 0.15,
    outputCostPerM: 0.60,
  },
  {
    key: ModelPresetKey.GEMINI_2_FLASH,
    label: 'Gemini 2.0 Flash',
    provider: 'Google',
    inputCostPerM: 0.10,
    outputCostPerM: 0.40,
  },
  {
    key: ModelPresetKey.CLAUDE_3_5_HAIKU,
    label: 'Claude 3.5 Haiku',
    provider: 'Anthropic',
    inputCostPerM: 0.80,
    outputCostPerM: 4.00,
  },
];

export const adminEconomicsService = {
  fetchEconomics: async (
    params: AdminSessionEconomicsParams
  ): Promise<AdminSessionEconomicsResponse> => {
    return await adminSessionApi.getSessionEconomics(params);
  },

  recalculateItem: (
    item: AdminSessionEconomicsItem,
    inputCostPerM: number,
    outputCostPerM: number,
    fullHourCost: number
  ): AdminSessionEconomicsItem => {
    const inRate = Math.max(0, inputCostPerM) / 1000000;
    const outRate = Math.max(0, outputCostPerM) / 1000000;
    const hourRate = Math.max(0, fullHourCost);

    const tokensCost = item.input_tokens * inRate + item.output_tokens * outRate;
    const expectedValue = (item.time_consumed_minutes / 60) * hourRate;
    const netMargin = expectedValue - tokensCost;
    const isProfitable = netMargin >= 0;

    return {
      ...item,
      tokens_cost: Number(tokensCost.toFixed(6)),
      expected_session_value: Number(expectedValue.toFixed(4)),
      net_margin: Number(netMargin.toFixed(4)),
      is_profitable: isProfitable,
    };
  },

  formatCurrency: (value: number, decimals: number = 4): string => {
    if (value === 0) return '$0.00';
    if (Math.abs(value) < 0.0001) {
      return `$${value.toFixed(6)}`;
    }
    return `$${value.toFixed(decimals)}`;
  },

  formatNumber: (value: number): string => {
    return new Intl.NumberFormat('en-US').format(value);
  },

  formatMinutes: (minutes: number): string => {
    if (minutes < 1) {
      const seconds = Math.round(minutes * 60);
      return `${seconds}s`;
    }
    const mins = Math.floor(minutes);
    const secs = Math.round((minutes - mins) * 60);
    if (secs === 0) return `${mins}m`;
    return `${mins}m ${secs}s`;
  },
};
