import { useState, useEffect, useCallback } from 'react';
import { whisperSTTService, WhisperModelStatus, WhisperProgressEvent } from '../services/stt/whisper_stt.service';

export interface UseWhisperSTTReturn {
  status: WhisperModelStatus;
  progress: number;
  currentFile: string;
  loadedBytes: number;
  totalBytes: number;
  isCached: boolean | null;
  isReady: boolean;
  isDownloading: boolean;
  errorMessage: string | null;
  isModalOpen: boolean;
  checkIsCached: () => Promise<boolean>;
  startDownload: () => Promise<void>;
  closeModal: () => void;
  openModal: () => void;
}

export const useWhisperSTT = (): UseWhisperSTTReturn => {
  const [status, setStatus] = useState<WhisperModelStatus>(whisperSTTService.getStatus());
  const [progress, setProgress] = useState<number>(0);
  const [currentFile, setCurrentFile] = useState<string>('');
  const [loadedBytes, setLoadedBytes] = useState<number>(0);
  const [totalBytes, setTotalBytes] = useState<number>(39 * 1024 * 1024);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCached, setIsCached] = useState<boolean | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    // Check initial cache state asynchronously
    let isMounted = true;
    whisperSTTService.checkIsModelCached().then((cached) => {
      if (isMounted) {
        setIsCached(cached);
        const isMobile = typeof navigator !== 'undefined' && (/android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || window.innerWidth < 768);
        const hasNative = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
        if (cached && whisperSTTService.getStatus() === WhisperModelStatus.UNLOADED) {
          // If native speech recognition is present on mobile, don't spin up the 40MB WASM worker
          if (!isMobile || !hasNative) {
            whisperSTTService.initModel().catch(() => {});
          }
        }
      }
    });

    const unsubscribe = whisperSTTService.subscribeStatus((event: WhisperProgressEvent) => {
      if (!isMounted) return;
      setStatus(event.status);
      setProgress(event.progress);
      setCurrentFile(event.currentFile);
      setLoadedBytes(event.loadedBytes);
      setTotalBytes(event.totalBytes);
      setErrorMessage(event.error || null);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const checkIsCached = useCallback(async (): Promise<boolean> => {
    const cached = await whisperSTTService.checkIsModelCached();
    setIsCached(cached);
    return cached;
  }, []);

  const startDownload = useCallback(async (): Promise<void> => {
    try {
      setErrorMessage(null);
      await whisperSTTService.initModel();
      setIsCached(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
      throw err;
    }
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const openModal = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  return {
    status,
    progress,
    currentFile,
    loadedBytes,
    totalBytes,
    isCached,
    isReady: status === WhisperModelStatus.READY,
    isDownloading: status === WhisperModelStatus.DOWNLOADING,
    errorMessage,
    isModalOpen,
    checkIsCached,
    startDownload,
    closeModal,
    openModal,
  };
};
