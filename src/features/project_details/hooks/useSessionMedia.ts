import { useState, useCallback, useRef } from 'react';
import { SessionImage, SessionDiagram } from '@/core/interfaces/session.interface';
import { fetchSessionImages, fetchSessionDiagrams, fetchSessionSimulations, deleteSessionImage, deleteBatchSessionImages } from '@/core/services/session.service';
import { showAlert } from '@/core/shared/alert';

interface UseSessionMediaResult {
  images: SessionImage[];
  diagrams: SessionDiagram[];
  simulations: SessionDiagram[];
  isLoadingImages: boolean;
  isLoadingDiagrams: boolean;
  isLoadingSimulations: boolean;
  isLoadingMoreImages: boolean;
  isLoadingMoreDiagrams: boolean;
  isLoadingMoreSimulations: boolean;
  hasMoreImages: boolean;
  hasMoreDiagrams: boolean;
  hasMoreSimulations: boolean;
  imageTotal: number;
  diagramTotal: number;
  simulationTotal: number;
  imagePage: number;
  diagramPage: number;
  simulationPage: number;
  loadImages: (sessionId: string, page?: number, append?: boolean) => Promise<void>;
  loadDiagrams: (sessionId: string, contentType?: string, page?: number, append?: boolean) => Promise<void>;
  loadSimulations: (sessionId: string, page?: number, append?: boolean) => Promise<void>;
  removeImage: (sessionId: string, imageId: string) => Promise<boolean>;
  removeBatchImages: (sessionId: string, imageIds: string[]) => Promise<boolean>;
}

export const useSessionMedia = (): UseSessionMediaResult => {
  const [images, setImages] = useState<SessionImage[]>([]);
  const [diagrams, setDiagrams] = useState<SessionDiagram[]>([]);
  const [simulations, setSimulations] = useState<SessionDiagram[]>([]);
  
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [isLoadingDiagrams, setIsLoadingDiagrams] = useState(false);
  const [isLoadingSimulations, setIsLoadingSimulations] = useState(false);

  const [isLoadingMoreImages, setIsLoadingMoreImages] = useState(false);
  const [isLoadingMoreDiagrams, setIsLoadingMoreDiagrams] = useState(false);
  const [isLoadingMoreSimulations, setIsLoadingMoreSimulations] = useState(false);
  
  const [hasMoreImages, setHasMoreImages] = useState(false);
  const [hasMoreDiagrams, setHasMoreDiagrams] = useState(false);
  const [hasMoreSimulations, setHasMoreSimulations] = useState(false);
  
  const [imageTotal, setImageTotal] = useState(0);
  const [diagramTotal, setDiagramTotal] = useState(0);
  const [simulationTotal, setSimulationTotal] = useState(0);

  const [imagePage, setImagePage] = useState(1);
  const [diagramPage, setDiagramPage] = useState(1);
  const [simulationPage, setSimulationPage] = useState(1);

  const activeImageSessionRef = useRef<string>('');
  const activeDiagramSessionRef = useRef<string>('');
  const activeSimSessionRef = useRef<string>('');

  const loadImages = useCallback(async (sessionId: string, page = 1, append = false) => {
    activeImageSessionRef.current = sessionId;
    const currentSession = sessionId;

    if (!sessionId) {
      setImages([]);
      setHasMoreImages(false);
      setImageTotal(0);
      return;
    }
    
    if (append) {
      setIsLoadingMoreImages(true);
    } else {
      setIsLoadingImages(true);
    }

    try {
      const res = await fetchSessionImages(sessionId, page, 12);
      if (activeImageSessionRef.current !== currentSession) return;
      if (append) {
        setImages((prev) => [...prev, ...(res.items || [])]);
      } else {
        setImages(res.items || []);
      }
      setHasMoreImages(res.has_more);
      setImageTotal(res.total);
      setImagePage(page);
    } catch {
      if (activeImageSessionRef.current === currentSession) {
        showAlert.error('Failed to load images.');
        if (!append) setImages([]);
      }
    } finally {
      if (activeImageSessionRef.current === currentSession) {
        setIsLoadingImages(false);
        setIsLoadingMoreImages(false);
      }
    }
  }, []);

  const loadDiagrams = useCallback(async (sessionId: string, contentType = 'all', page = 1, append = false) => {
    activeDiagramSessionRef.current = sessionId;
    const currentSession = sessionId;

    if (!sessionId) {
      setDiagrams([]);
      setHasMoreDiagrams(false);
      setDiagramTotal(0);
      return;
    }

    if (append) {
      setIsLoadingMoreDiagrams(true);
    } else {
      setIsLoadingDiagrams(true);
    }

    try {
      const res = await fetchSessionDiagrams(sessionId, page, 10, contentType);
      if (activeDiagramSessionRef.current !== currentSession) return;
      if (append) {
        setDiagrams((prev) => [...prev, ...(res.items || [])]);
      } else {
        setDiagrams(res.items || []);
      }
      setHasMoreDiagrams(res.has_more);
      setDiagramTotal(res.total);
      setDiagramPage(page);
    } catch {
      if (activeDiagramSessionRef.current === currentSession) {
        showAlert.error('Failed to load diagrams.');
        if (!append) setDiagrams([]);
      }
    } finally {
      if (activeDiagramSessionRef.current === currentSession) {
        setIsLoadingDiagrams(false);
        setIsLoadingMoreDiagrams(false);
      }
    }
  }, []);

  const loadSimulations = useCallback(async (sessionId: string, page = 1, append = false) => {
    activeSimSessionRef.current = sessionId;
    const currentSession = sessionId;

    if (!sessionId) {
      setSimulations([]);
      setHasMoreSimulations(false);
      setSimulationTotal(0);
      return;
    }

    if (append) {
      setIsLoadingMoreSimulations(true);
    } else {
      setIsLoadingSimulations(true);
    }

    try {
      const res = await fetchSessionSimulations(sessionId, page, 10);
      if (activeSimSessionRef.current !== currentSession) return;
      if (append) {
        setSimulations((prev) => [...prev, ...(res.items || [])]);
      } else {
        setSimulations(res.items || []);
      }
      setHasMoreSimulations(res.has_more);
      setSimulationTotal(res.total);
      setSimulationPage(page);
    } catch {
      if (activeSimSessionRef.current === currentSession) {
        showAlert.error('Failed to load simulations.');
        if (!append) setSimulations([]);
      }
    } finally {
      if (activeSimSessionRef.current === currentSession) {
        setIsLoadingSimulations(false);
        setIsLoadingMoreSimulations(false);
      }
    }
  }, []);

  const removeImage = useCallback(async (sessionId: string, imageId: string): Promise<boolean> => {
    try {
      await deleteSessionImage(sessionId, imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      setImageTotal((prev) => Math.max(0, prev - 1));
      showAlert.success('Image deleted.');
      return true;
    } catch {
      showAlert.error('Failed to delete image.');
      return false;
    }
  }, []);

  const removeBatchImages = useCallback(async (sessionId: string, imageIds: string[]): Promise<boolean> => {
    try {
      await deleteBatchSessionImages(sessionId, imageIds);
      setImages((prev) => prev.filter((img) => !imageIds.includes(img.id)));
      setImageTotal((prev) => Math.max(0, prev - imageIds.length));
      showAlert.success(`${imageIds.length} image(s) deleted.`);
      return true;
    } catch {
      showAlert.error('Failed to delete images.');
      return false;
    }
  }, []);

  return {
    images,
    diagrams,
    simulations,
    isLoadingImages,
    isLoadingDiagrams,
    isLoadingSimulations,
    isLoadingMoreImages,
    isLoadingMoreDiagrams,
    isLoadingMoreSimulations,
    hasMoreImages,
    hasMoreDiagrams,
    hasMoreSimulations,
    imageTotal,
    diagramTotal,
    simulationTotal,
    imagePage,
    diagramPage,
    simulationPage,
    loadImages,
    loadDiagrams,
    loadSimulations,
    removeImage,
    removeBatchImages,
  };
};
