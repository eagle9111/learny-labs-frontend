import { getRequest, postRequest } from '@/core/apis/api_helpers';

export interface TTSLandingSampleItem {
  language: string;
  tutor_name: string;
  voice_name: string;
  transcript: string;
  audio_base64: string;
}

export interface TTSLandingSamplesResponse {
  samples: Record<string, TTSLandingSampleItem>;
}

export interface TTSSynthesizeRequest {
  text: string;
  language_code?: string;
  voice_id?: string;
}

export interface TTSSynthesizeResponse {
  audio_base64: string;
}

export const ttsApi = {
  getLandingSamples: async (): Promise<TTSLandingSamplesResponse> => {
    return await getRequest<TTSLandingSamplesResponse>('/tts/landing-samples');
  },
  synthesize: async (payload: TTSSynthesizeRequest): Promise<TTSSynthesizeResponse> => {
    return await postRequest<TTSSynthesizeResponse>('/tts/synthesize', payload);
  },
};
