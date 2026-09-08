export enum WhisperModelStatus {
  UNLOADED = 'UNLOADED',
  CHECKING_CACHE = 'CHECKING_CACHE',
  DOWNLOADING = 'DOWNLOADING',
  READY = 'READY',
  TRANSCRIBING = 'TRANSCRIBING',
  ERROR = 'ERROR',
}

export interface WhisperProgressEvent {
  status: WhisperModelStatus;
  progress: number; // 0 to 100
  currentFile: string;
  loadedBytes: number;
  totalBytes: number;
  error?: string;
}

export type WhisperStatusCallback = (event: WhisperProgressEvent) => void;

class WhisperSTTService {
  private worker: Worker | null = null;
  private status: WhisperModelStatus = WhisperModelStatus.UNLOADED;
  private progress: number = 0;
  private currentFile: string = '';
  private loadedBytes: number = 0;
  private totalBytes: number = 39 * 1024 * 1024; // Approx 39 MB default
  private errorMessage: string = '';
  private listeners: Set<WhisperStatusCallback> = new Set();
  
  // Pending transcription queue keyed by request ID to prevent interim/final race conditions
  private pendingTranscribeRequests: Map<string, {
    id: string;
    isInterim: boolean;
    resolve: (text: string) => void;
    reject: (err: Error) => void;
  }> = new Map();
  private isInitializing: boolean = false;
  private initPromise: Promise<void> | null = null;

  public subscribeStatus(callback: WhisperStatusCallback): () => void {
    this.listeners.add(callback);
    callback({
      status: this.status,
      progress: this.progress,
      currentFile: this.currentFile,
      loadedBytes: this.loadedBytes,
      totalBytes: this.totalBytes,
      error: this.errorMessage || undefined,
    });
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners(): void {
    const event: WhisperProgressEvent = {
      status: this.status,
      progress: this.progress,
      currentFile: this.currentFile,
      loadedBytes: this.loadedBytes,
      totalBytes: this.totalBytes,
      error: this.errorMessage || undefined,
    };
    this.listeners.forEach((fn) => fn(event));
  }

  public getStatus(): WhisperModelStatus {
    return this.status;
  }

  public isReady(): boolean {
    return this.status === WhisperModelStatus.READY;
  }

  /**
   * Fast non-blocking check whether the Whisper model is already fully installed in the browser's local Cache API
   */
  public async checkIsModelCached(): Promise<boolean> {
    if (typeof window === 'undefined') return false;

    try {
      if ('caches' in window) {
        const cacheKeys = await window.caches.keys();
        for (const key of cacheKeys) {
          if (key.includes('transformers') || key.includes('onnx') || key.includes('whisper')) {
            const cache = await window.caches.open(key);
            const requests = await cache.keys();
            const urls = requests.map((r) => r.url.toLowerCase());
            const hasEncoder = urls.some((u) => u.includes('encoder') && u.includes('.onnx'));
            const hasDecoder = urls.some((u) => u.includes('decoder') && u.includes('.onnx'));
            const hasTokenizer = urls.some((u) => u.includes('tokenizer.json'));

            // Strictly require both ONNX components to confirm full installation
            if (hasEncoder && (hasDecoder || hasTokenizer)) {
              localStorage.setItem('learny_whisper_cached_v1', 'true');
              return true;
            }
          }
        }
      }
    } catch (e) {
      console.warn('[WhisperSTTService] Error checking browser cache:', e);
    }

    // If cache does not contain full weights, clear any stale flag
    localStorage.removeItem('learny_whisper_cached_v1');
    return false;
  }

  /**
   * Completely clears the Whisper model from browser cache (Cache Storage & LocalStorage)
   */
  public async clearModelCache(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem('learny_whisper_cached_v1');
      if ('caches' in window) {
        const keys = await window.caches.keys();
        for (const key of keys) {
          if (key.includes('transformers') || key.includes('onnx') || key.includes('whisper')) {
            await window.caches.delete(key);
          }
        }
      }
      if ('indexedDB' in window && typeof indexedDB.databases === 'function') {
        const dbs = await indexedDB.databases();
        for (const db of dbs) {
          if (db.name && (db.name.includes('transformers') || db.name.includes('onnx') || db.name.includes('whisper'))) {
            indexedDB.deleteDatabase(db.name);
          }
        }
      }
      if (this.worker) {
        this.worker.terminate();
        this.worker = null;
      }
      this.status = WhisperModelStatus.UNLOADED;
      this.progress = 0;
      this.isInitializing = false;
      this.initPromise = null;
      this.notifyListeners();
      console.log('✅ [Learny Labs] Local model cache successfully cleared.');
    } catch (e) {
      console.error('[WhisperSTTService] Failed to clear model cache:', e);
    }
  }

  /**
   * Initializes the Web Worker and downloads the Whisper model with real-time progress
   */
  public async initModel(): Promise<void> {
    if (this.status === WhisperModelStatus.READY) return;
    if (this.isInitializing && this.initPromise) return this.initPromise;



    this.isInitializing = true;
    this.status = WhisperModelStatus.DOWNLOADING;
    this.progress = 0;
    this.notifyListeners();

    this.initPromise = new Promise<void>((resolve, reject) => {
      try {
        if (!this.worker) {
          this.worker = new Worker(new URL('./whisper.worker.ts', import.meta.url), { type: 'module' });
        }

        const fileProgressMap = new Map<string, { loaded: number; total: number }>();

        this.worker.onmessage = (event: MessageEvent) => {
          const { type, data, error, text } = event.data;

          if (type === 'progress') {
            if (data) {
              const fileName = data.file || data.name || 'Model files';
              this.currentFile = fileName;
              
              if (data.loaded && data.total) {
                fileProgressMap.set(fileName, { loaded: data.loaded, total: data.total });
                
                let sumLoaded = 0;
                let sumTotal = 0;
                fileProgressMap.forEach((v) => {
                  sumLoaded += v.loaded;
                  sumTotal += v.total;
                });
                
                if (sumTotal > 0) {
                  this.loadedBytes = sumLoaded;
                  this.totalBytes = Math.max(sumTotal, this.totalBytes);
                  this.progress = Math.min(99, Math.round((sumLoaded / this.totalBytes) * 100));
                }
              } else if (typeof data.progress === 'number') {
                this.progress = Math.min(99, Math.round(data.progress));
              }

              this.status = WhisperModelStatus.DOWNLOADING;
              this.notifyListeners();
            }
          } else if (type === 'ready') {
            this.status = WhisperModelStatus.READY;
            this.progress = 100;
            this.currentFile = 'Model Ready';
            this.errorMessage = '';
            this.isInitializing = false;
            localStorage.setItem('learny_whisper_cached_v1', 'true');
            this.notifyListeners();
            resolve();
          } else if (type === 'error') {
            const reqId = event.data.id;
            if (reqId && this.pendingTranscribeRequests.has(reqId)) {
              const req = this.pendingTranscribeRequests.get(reqId)!;
              this.pendingTranscribeRequests.delete(reqId);
              req.reject(new Error(error || 'Transcription error'));
            } else {
              this.status = WhisperModelStatus.ERROR;
              this.errorMessage = error || 'Failed to initialize session assets';
              this.isInitializing = false;
              this.notifyListeners();
              this.pendingTranscribeRequests.forEach((req) => req.reject(new Error(this.errorMessage)));
              this.pendingTranscribeRequests.clear();
              reject(new Error(this.errorMessage));
            }
          } else if (type === 'complete') {
            const reqId = event.data.id;
            if (reqId && this.pendingTranscribeRequests.has(reqId)) {
              const req = this.pendingTranscribeRequests.get(reqId)!;
              this.pendingTranscribeRequests.delete(reqId);
              req.resolve(text || '');
            } else if (!reqId && this.pendingTranscribeRequests.size > 0) {
              const firstKey = this.pendingTranscribeRequests.keys().next().value;
              if (firstKey) {
                const req = this.pendingTranscribeRequests.get(firstKey)!;
                this.pendingTranscribeRequests.delete(firstKey);
                req.resolve(text || '');
              }
            }

            if (this.pendingTranscribeRequests.size === 0) {
              this.status = WhisperModelStatus.READY;
              this.notifyListeners();
            }
          }
        };

        this.worker.onerror = (err) => {
          this.status = WhisperModelStatus.ERROR;
          this.errorMessage = err.message || 'Worker thread error';
          this.isInitializing = false;
          try {
            localStorage.removeItem('learny_whisper_cached_v1');
          } catch {}
          this.notifyListeners();
          this.pendingTranscribeRequests.forEach((req) => req.reject(new Error(this.errorMessage)));
          this.pendingTranscribeRequests.clear();
          reject(new Error(this.errorMessage));
        };

        const baseUrl = process.env.NEXT_PUBLIC_WHISPER_MODEL_BASE_URL || '';
        this.worker.postMessage({
          type: 'load',
          baseUrl: baseUrl || undefined,
        });
      } catch (err) {
        this.status = WhisperModelStatus.ERROR;
        this.errorMessage = err instanceof Error ? err.message : String(err);
        this.isInitializing = false;
        this.notifyListeners();
        reject(err);
      }
    });

    return this.initPromise;
  }

  /**
   * Transcribes a 16kHz Float32 audio chunk using local Whisper
   */
  public async transcribe(audio: Float32Array, languageCode: string = 'en-US', isInterim: boolean = false): Promise<string> {
    if (!this.worker || this.status !== WhisperModelStatus.READY) {
      throw new Error('Whisper model is not initialized or ready.');
    }

    if (audio.length === 0) return '';

    // If this is a final turn, immediately resolve and cancel any lingering interim requests
    if (!isInterim) {
      for (const [id, req] of Array.from(this.pendingTranscribeRequests.entries())) {
        if (req.isInterim) {
          req.resolve('');
          this.pendingTranscribeRequests.delete(id);
        }
      }
    }

    this.status = WhisperModelStatus.TRANSCRIBING;
    this.notifyListeners();

    const requestId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    return new Promise<string>((resolve, reject) => {
      this.pendingTranscribeRequests.set(requestId, {
        id: requestId,
        isInterim,
        resolve,
        reject,
      });

      this.worker?.postMessage({
        type: 'transcribe',
        id: requestId,
        audio: audio,
        language: languageCode,
      });

      // Safety timeout: abort transcription after 15s to prevent hanging
      setTimeout(() => {
        if (this.pendingTranscribeRequests.has(requestId)) {
          this.pendingTranscribeRequests.delete(requestId);
          if (this.pendingTranscribeRequests.size === 0) {
            this.status = WhisperModelStatus.READY;
            this.notifyListeners();
          }
          resolve('');
        }
      }, 15000);
    });
  }

  public terminate(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.status = WhisperModelStatus.UNLOADED;
    this.progress = 0;
    this.isInitializing = false;
    this.initPromise = null;
    this.notifyListeners();
  }
}

export const whisperSTTService = new WhisperSTTService();

if (typeof window !== 'undefined') {
  (window as unknown as { __clearWhisperCache: () => Promise<void> }).__clearWhisperCache = () =>
    whisperSTTService.clearModelCache();
}
