export enum EconomicsProfitabilityFilter {
  ALL = 'all',
  PROFITABLE = 'profitable',
  LOSS = 'loss',
}

export enum EconomicsDurationFilter {
  ALL = 'all',
  UNDER_15_MIN = 'under_15_min',
  OVER_15_MIN = 'over_15_min',
}

export enum ModelPresetKey {
  DEEPSEEK_V3 = 'deepseek_v3',
  DEEPSEEK_R1 = 'deepseek_r1',
  GPT_4O_MINI = 'gpt_4o_mini',
  GEMINI_2_FLASH = 'gemini_2_flash',
  CLAUDE_3_5_HAIKU = 'claude_3_5_haiku',
  CUSTOM = 'custom',
}

export interface ModelPresetConfig {
  key: ModelPresetKey;
  label: string;
  provider: string;
  inputCostPerM: number;
  outputCostPerM: number;
}

export interface AdminSessionEconomicsItem {
  id: string;
  name: string;
  user_email: string;
  time_consumed_minutes: number;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  tokens_cost: number;
  expected_session_value: number;
  net_margin: number;
  is_profitable: boolean;
  created_at: string | null;
}

export interface AdminSessionEconomicsResponse {
  items: AdminSessionEconomicsItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  total_tokens_cost: number;
  total_expected_revenue: number;
  total_net_margin: number;
  profitable_count: number;
  loss_count: number;
}

export interface AdminSessionEconomicsParams {
  input_cost_per_m: number;
  output_cost_per_m: number;
  full_hour_session_cost: number;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface EconomicsInputState {
  inputCostPerM: number;
  outputCostPerM: number;
  fullHourSessionCost: number;
}
