import { getRequest } from '@/core/apis/api_helpers';

export interface VoiceOption {
  value: string;
  label: string;
  language: string;
}

export interface VoicesResponse {
  voices: VoiceOption[];
}

export const VoicesAPI = {
  getAvailableVoices: async (): Promise<VoicesResponse> => {
    return getRequest<VoicesResponse>('/tts/voices');
  }
};
