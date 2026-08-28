import { pipeline, env, type ProgressCallback, type ProgressInfo } from '@huggingface/transformers';

// Configure transformers.js environment for in-browser client execution
env.allowLocalModels = false;
env.useBrowserCache = true;

// Define custom worker message interfaces
export interface WhisperWorkerInitMessage {
  type: 'load';
  modelId?: string;
  baseUrl?: string;
}

export interface WhisperWorkerTranscribeMessage {
  type: 'transcribe';
  audio: Float32Array;
  language?: string;
}

export type WhisperWorkerIncomingMessage = WhisperWorkerInitMessage | WhisperWorkerTranscribeMessage;

export type WhisperProgressCallbackData = ProgressInfo;

class WhisperPipelineSingleton {
  static modelId = 'onnx-community/whisper-tiny';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static instance: Promise<any> | null = null;

  static async getInstance(
    customModelId?: string,
    baseUrl?: string,
    progressCallback?: ProgressCallback
  ) {
    if (baseUrl) {
      const cleanUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
      const lastSlashIndex = cleanUrl.lastIndexOf('/');
      if (lastSlashIndex !== -1) {
        env.remoteHost = cleanUrl.slice(0, lastSlashIndex + 1);
        const modelFolder = cleanUrl.slice(lastSlashIndex + 1);
        env.remotePathTemplate = `${modelFolder}/`;
      } else {
        env.remoteHost = `${cleanUrl}/`;
        env.remotePathTemplate = '';
      }
    }

    const targetModel = customModelId || this.modelId;

    if (!this.instance) {
      this.instance = pipeline('automatic-speech-recognition', targetModel, {
        dtype: {
          encoder_model: 'fp32',
          decoder_model_merged: 'q4',
        },
        device: 'wasm',
        progress_callback: progressCallback,
      });
    }
    return this.instance;
  }
}

self.addEventListener('message', async (event: MessageEvent<WhisperWorkerIncomingMessage>) => {
  const message = event.data;

  if (message.type === 'load') {
    try {
      self.postMessage({ type: 'status', status: 'loading' });
      try {
        await WhisperPipelineSingleton.getInstance(
          message.modelId,
          message.baseUrl,
          (progressData: WhisperProgressCallbackData) => {
            self.postMessage({
              type: 'progress',
              data: progressData,
            });
          }
        );
      } catch (fetchErr) {
        if (message.baseUrl) {
          console.warn('[WhisperWorker] Custom baseUrl failed (CORS/network), falling back to HuggingFace CDN:', fetchErr);
          WhisperPipelineSingleton.instance = null;
          env.remoteHost = 'https://huggingface.co/';
          env.remotePathTemplate = '{model}/resolve/main/';
          await WhisperPipelineSingleton.getInstance(
            message.modelId,
            undefined,
            (progressData: WhisperProgressCallbackData) => {
              self.postMessage({
                type: 'progress',
                data: progressData,
              });
            }
          );
        } else {
          throw fetchErr;
        }
      }
      self.postMessage({ type: 'ready' });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      self.postMessage({ type: 'error', error: errorMsg });
    }
  } else if (message.type === 'transcribe') {
    try {
      const transcriber = await WhisperPipelineSingleton.getInstance();
      
      const lang = message.language ? message.language.split('-')[0].toLowerCase() : 'en';
      // Map standard ISO codes
      const whisperLangMap: Record<string, string> = {
        en: 'english',
        ar: 'arabic',
        es: 'spanish',
        fr: 'french',
        de: 'german',
        it: 'italian',
        pt: 'portuguese',
        zh: 'chinese',
        ja: 'japanese',
        ko: 'korean',
        ru: 'russian',
        hi: 'hindi',
      };
      const whisperLang = whisperLangMap[lang] || lang;

      const output = await transcriber(message.audio, {
        language: whisperLang,
        task: 'transcribe',
        chunk_length_s: 30,
        stride_length_s: 5,
        return_timestamps: false,
      });

      const text = typeof output === 'object' && output && 'text' in output ? String(output.text) : String(output);
      self.postMessage({ type: 'complete', text: text.trim() });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      self.postMessage({ type: 'error', error: errorMsg });
    }
  }
});
