import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  SimulationControlParam,
  SimulationParamValue,
  SimulationPayload,
  SimulationIframeMessage,
} from '../types/simulation.types';
import { SimulationSandboxService } from '../services/simulation-sandbox.service';

export const useSimulationRenderer = (content: string) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  const [isAutoReload, setIsAutoReload] = useState(true);

  // 1. Safely Parse Payload
  const payload: SimulationPayload = useMemo(() => {
    try {
      const parsed = JSON.parse(content);
      if (typeof parsed === 'object' && parsed !== null) {
        return {
          title: parsed.title || 'Interactive Simulation',
          simulation_type: parsed.simulation_type || 'custom_canvas',
          description: parsed.description || '',
          code: SimulationSandboxService.cleanSimulationCode(parsed.code || ''),
          parameters_json: parsed.parameters_json || '[]',
        };
      }
    } catch {
      // Content is raw text/code
    }

    return {
      title: 'Interactive Simulation',
      simulation_type: 'custom_canvas',
      description: '',
      code: SimulationSandboxService.cleanSimulationCode(content || ''),
      parameters_json: '[]',
    };
  }, [content]);

  // 2. Parse dynamic controls (sliders, buttons, switches, radio groups)
  const controlParams: SimulationControlParam[] = useMemo(() => {
    return SimulationSandboxService.parseControlParams(payload.parameters_json);
  }, [payload.parameters_json]);

  const actionParams: SimulationControlParam[] = useMemo(() => {
    return controlParams.filter((p) => p.type === 'button' || p.type === 'action');
  }, [controlParams]);

  const inputParams: SimulationControlParam[] = useMemo(() => {
    return controlParams.filter((p) => p.type !== 'button' && p.type !== 'action');
  }, [controlParams]);

  // 3. Dynamic parameter values state
  const [paramValues, setParamValues] = useState<Record<string, SimulationParamValue>>(() => {
    return SimulationSandboxService.buildInitialParamValues(controlParams);
  });

  // Re-sync parameter defaults if controlParams change
  useEffect(() => {
    setParamValues(SimulationSandboxService.buildInitialParamValues(controlParams));
  }, [controlParams]);

  // 4. Safe postMessage to sandboxed iframe
  const postToIframe = useCallback((message: SimulationIframeMessage) => {
    if (iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(message, '*');
      } catch (e) {
        console.warn('[useSimulationRenderer] postMessage error:', e);
      }
    }
  }, []);

  // 5. Handshake: Listen for SIM_IFRAME_READY
  useEffect(() => {
    const handleWindowMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'SIM_IFRAME_READY') {
        setIsIframeLoaded(true);
        postToIframe({
          type: 'INIT',
          code: payload.code || '',
          params: paramValues,
          isPlaying: isPlaying && isVisible,
          autoReload: isAutoReload,
        });
      }
    };
    window.addEventListener('message', handleWindowMessage);
    return () => window.removeEventListener('message', handleWindowMessage);
  }, [payload.code, paramValues, isPlaying, isVisible, isAutoReload, postToIframe]);

  // 6. Synchronize code when loaded
  useEffect(() => {
    if (!isIframeLoaded) return;
    postToIframe({
      type: 'INIT',
      code: payload.code || '',
      params: paramValues,
      isPlaying: isPlaying && isVisible,
    });
  }, [isIframeLoaded, payload.code, postToIframe]);

  // 7. Synchronize parameter value changes
  useEffect(() => {
    if (!isIframeLoaded) return;
    postToIframe({
      type: 'UPDATE_PARAMS',
      params: paramValues,
    });
  }, [paramValues, isIframeLoaded, postToIframe]);

  // 8. Synchronize play/pause state
  useEffect(() => {
    if (!isIframeLoaded) return;
    postToIframe({
      type: 'SET_PLAYING',
      isPlaying: isPlaying && isVisible,
    });
  }, [isPlaying, isVisible, isIframeLoaded, postToIframe]);

  // 9. Fullscreen controls
  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      if (container.requestFullscreen) {
        container.requestFullscreen().catch(() => setIsFullscreen(true));
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => setIsFullscreen(false));
      } else {
        setIsFullscreen(false);
      }
    }
  }, []);

  useEffect(() => {
    const handleFSChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFSChange);
    document.addEventListener('webkitfullscreenchange', handleFSChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFSChange);
      document.removeEventListener('webkitfullscreenchange', handleFSChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  // 10. Pause offscreen simulation to save battery and CPU
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(entry?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const paramValuesRef = useRef<Record<string, SimulationParamValue>>(paramValues);
  useEffect(() => {
    paramValuesRef.current = paramValues;
  }, [paramValues]);

  const reloadDebounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleRelaunchWithParams = useCallback(
    (newParams: Record<string, SimulationParamValue>) => {
      if (reloadDebounceTimerRef.current) {
        clearTimeout(reloadDebounceTimerRef.current);
      }
      reloadDebounceTimerRef.current = setTimeout(() => {
        postToIframe({
          type: 'RELOAD',
          code: payload.code || '',
          params: newParams,
        });
      }, 250);
    },
    [payload.code, postToIframe]
  );

  useEffect(() => {
    return () => {
      if (reloadDebounceTimerRef.current) {
        clearTimeout(reloadDebounceTimerRef.current);
      }
    };
  }, []);

  // Control handlers
  const handleSliderChange = useCallback(
    (key: string, val: number) => {
      setParamValues((prev) => {
        const next = { ...prev, [key]: val };
        paramValuesRef.current = next;
        scheduleRelaunchWithParams(next);
        return next;
      });
    },
    [scheduleRelaunchWithParams]
  );

  const handleToggleChange = useCallback(
    (key: string, val: boolean) => {
      setParamValues((prev) => {
        const next = { ...prev, [key]: val };
        paramValuesRef.current = next;
        scheduleRelaunchWithParams(next);
        return next;
      });
    },
    [scheduleRelaunchWithParams]
  );

  const handleRadioChange = useCallback(
    (key: string, val: string) => {
      setParamValues((prev) => {
        const next = { ...prev, [key]: val };
        paramValuesRef.current = next;
        scheduleRelaunchWithParams(next);
        return next;
      });
    },
    [scheduleRelaunchWithParams]
  );

  const handleActionClick = useCallback(
    (key: string) => {
      postToIframe({
        type: 'ACTION',
        action: key,
        params: paramValues,
      });
    },
    [postToIframe, paramValues]
  );

  const resetSimulation = useCallback(() => {
    const initial = SimulationSandboxService.buildInitialParamValues(controlParams);
    setParamValues(initial);
    setIsPlaying(true);
    postToIframe({
      type: 'RESET',
      code: payload.code || '',
      params: initial,
    });
  }, [controlParams, payload.code, postToIframe]);

  const reloadSimulation = useCallback(() => {
    setIsPlaying(true);
    postToIframe({
      type: 'RELOAD',
      code: payload.code || '',
      params: paramValues,
    });
  }, [payload.code, paramValues, postToIframe]);

  const toggleAutoReload = useCallback(() => {
    setIsAutoReload((prev) => {
      const next = !prev;
      postToIframe({
        type: 'SET_AUTO_RELOAD',
        autoReload: next,
      });
      return next;
    });
  }, [postToIframe]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const sandboxSrcDoc = useMemo(() => {
    return SimulationSandboxService.getSandboxSrcDoc();
  }, []);

  return {
    iframeRef,
    containerRef,
    payload,
    controlParams,
    actionParams,
    inputParams,
    paramValues,
    isPlaying,
    isFullscreen,
    isAutoReload,
    sandboxSrcDoc,
    handleSliderChange,
    handleToggleChange,
    handleRadioChange,
    handleActionClick,
    resetSimulation,
    reloadSimulation,
    toggleAutoReload,
    togglePlay,
    toggleFullscreen,
    setIsIframeLoaded,
  };
};
