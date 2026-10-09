import { classroomService } from '../../../services/classroom.service';
import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useEffectEvent } from 'react';
import {
  SimulationControlParam,
  SimulationParamValue,
  SimulationPayload,
  SimulationIframeMessage,
  SimulationLessonState,
} from '../types/simulation.types';
import { SimulationSandboxService } from '../services/simulation-sandbox.service';

export const useSimulationRenderer = (content: string, itemId?: string, tutorEnabled = true) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lesson, setLesson] = useState<SimulationLessonState | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [runtimeStatus, setRuntimeStatus] = useState<'loading' | 'running' | 'error'>('loading');

  // 1. Safely Parse Payload
  const payload: SimulationPayload = useMemo(() => {
    try {
      let raw = (content || '').trim();
      if (raw.startsWith('```')) {
        raw = raw.replace(/^```[a-zA-Z0-9_-]*\s*/i, '').replace(/\s*```$/, '').trim();
      }

      let parsed: unknown = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        // 1. Try extracting any JSON object substring inside the raw content
        const jsonMatch = raw.match(/(\{[\s\S]*\})/);
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[1]);
          } catch {
            // 2. If JSON was truncated/cropped mid-stream, extract the "code" field via regex
            const codeMatch = raw.match(/"code"\s*:\s*"((?:\\.|[^"\\])*)"/);
            if (codeMatch) {
              try {
                parsed = {
                  title: 'Interactive Simulation',
                  code: JSON.parse(`"${codeMatch[1]}"`),
                  parameters_json: '[]'
                };
              } catch {
                // ignore
              }
            }
          }
        }
      }

      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const data = parsed as Record<string, unknown>;
        const rawParams = data.parameters_json || data.parameters || data.controls;
        const paramsJson = typeof rawParams === 'string'
          ? rawParams
          : JSON.stringify(rawParams || []);

        return {
          title: typeof data.title === 'string' ? data.title : 'Interactive Simulation',
          simulation_type: typeof data.simulation_type === 'string' ? data.simulation_type : 'custom_canvas',
          description: typeof data.description === 'string' ? data.description : '',
          code: SimulationSandboxService.cleanSimulationCode(typeof data.code === 'string' ? data.code : ''),
          parameters_json: paramsJson,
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

  const [hasAnimation, setHasAnimation] = useState<boolean>(() => {
    return SimulationSandboxService.detectHasAnimation(payload, controlParams);
  });

  // Re-sync parameter defaults and animation capability if controlParams change
  useEffect(() => {
    setParamValues(SimulationSandboxService.buildInitialParamValues(controlParams));
    setHasAnimation(SimulationSandboxService.detectHasAnimation(payload, controlParams));
  }, [controlParams, payload]);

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

  // 5. Register before the iframe can announce worker readiness.
  useLayoutEffect(() => {
    const handleWindowMessage = (e: MessageEvent) => {
      if (e.source !== iframeRef.current?.contentWindow) return;
      if (e.data?.type === 'SIM_ERROR') {
        setRuntimeError(String(e.data.message || 'Simulation failed.'));
        setRuntimeStatus('error');
        if (tutorEnabled) classroomService.recordSimulationRuntime(payload.title, 'error', String(e.data.message || 'Simulation failed.'), itemId);
      } else if (e.data?.type === 'SIM_RUNNING') {
        setRuntimeError(null);
        setRuntimeStatus('running');
        if (typeof e.data.hasAnimation === 'boolean') {
          setHasAnimation(e.data.hasAnimation);
        }
        if (tutorEnabled) {
          classroomService.recordSimulationRuntime(payload.title, 'running', '', itemId);
          classroomService.queueSimulationIntroduction(payload.title, payload.description || '', controlParams.map(p => p.name || p.key), itemId);
        }
      } else if (e.data?.type === 'SIM_IFRAME_READY') {
        setIsIframeLoaded(true);
      } else if (e.data?.type === 'SIM_COMPLETE') {
        setIsPlaying(false);
      } else if (e.data?.type === 'SIM_LESSON_STATE') {
        const value = e.data.lesson;
        if (!value || typeof value.phase !== 'string' || typeof value.explanation !== 'string') return;
        const metrics: Record<string, string | number> = {};
        for (const [key, metric] of Object.entries(value.metrics || {}).slice(0, 6)) {
          if (typeof metric === 'string' || (typeof metric === 'number' && Number.isFinite(metric))) metrics[key] = metric;
        }
        if (tutorEnabled) classroomService.updateSimulationObservation(payload.title, value.phase + ': ' + value.explanation, itemId);
        setLesson({
          phase: value.phase, explanation: value.explanation, metrics,
          progress: Number.isFinite(value.progress) ? value.progress : undefined,
          total: Number.isFinite(value.total) ? value.total : undefined,
          complete: value.complete === true,
        });
        if (Number.isFinite(value.progress) && controlParams.some((control) => control.key === 'progress')) {
          setParamValues((previous) => previous.progress === value.progress ? previous : { ...previous, progress: value.progress });
        }
      }
    };
    window.addEventListener('message', handleWindowMessage);
    return () => window.removeEventListener('message', handleWindowMessage);
  }, [itemId, payload.title, payload.description, controlParams, actionParams, tutorEnabled]);

  const stepAction = actionParams.find((action) => /^(?:step|next[_-]?step|next|advance)$/i.test(action.key))?.key;

  const initializeRuntime = useEffectEvent(() => {
    postToIframe({type: 'INIT', code: payload.code || '', params: SimulationSandboxService.buildInitialParamValues(controlParams), isPlaying: false, stepAction});
  });

  // 6. Synchronize code when loaded
  useEffect(() => {
    if (!isIframeLoaded) return;
    setRuntimeError(null);
    setRuntimeStatus('loading');
    setLesson(null);
    setIsPlaying(false);
    initializeRuntime();
  }, [isIframeLoaded, payload.code, payload.parameters_json, postToIframe]);

  // A missing handshake/paint must become a visible failure, never endless loading.
  useEffect(() => {
    if (runtimeStatus !== 'loading' || !isVisible) return;
    const timeout = setTimeout(() => {
      if (document.hidden) return;
      const message = 'The simulation did not produce visible output in time.';
      setRuntimeError(message);
      setRuntimeStatus('error');
      if (tutorEnabled) classroomService.recordSimulationRuntime(payload.title, 'error', message, itemId);
    }, 15000);
    return () => clearTimeout(timeout);
  }, [runtimeStatus, isVisible, itemId, payload.code, payload.title, tutorEnabled]);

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

    if (isFullscreen && !document.fullscreenElement) {
      setIsFullscreen(false);
    } else if (!document.fullscreenElement) {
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
  }, [isFullscreen]);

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

  // Control handlers
  const handleSliderChange = useCallback(
    (key: string, val: number) => {
      if (key === 'progress') setIsPlaying(false);
      setParamValues((prev) => {
        const next = { ...prev, [key]: val };
        return next;
      });
    },
    []
  );

  const handleToggleChange = useCallback(
    (key: string, val: boolean) => {
      setParamValues((prev) => {
        const next = { ...prev, [key]: val };
        return next;
      });
    },
    []
  );

  const handleRadioChange = useCallback(
    (key: string, val: string) => {
      setParamValues((prev) => {
        const next = { ...prev, [key]: val };
        return next;
      });
    },
    []
  );

  const resetSimulation = useCallback(() => {
    const initial = SimulationSandboxService.buildInitialParamValues(controlParams);
    setParamValues(initial);
    setIsPlaying(false);
    setRuntimeError(null);
    setRuntimeStatus('loading');
    setLesson(null);
    postToIframe({
      type: 'RESET',
      code: payload.code || '',
      params: initial,
      isPlaying: false,
      stepAction,
    });
    const resetParam = actionParams.find((p) => /^(?:reset|restart|clear)/i.test(p.key) || /^(?:reset|restart|clear)/i.test(p.name));
    if (resetParam) {
      postToIframe({
        type: 'ACTION',
        action: resetParam.key,
        params: { ...initial, [resetParam.key]: true },
      });
    }
  }, [stepAction, controlParams, payload.code, postToIframe, actionParams]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const nextPlaying = !prev;
      postToIframe({
        type: 'SET_PLAYING',
        isPlaying: nextPlaying,
      });
      if (nextPlaying) {
        const playParam = actionParams.find((p) => /^(?:play|start)/i.test(p.key) || /^(?:play|start)/i.test(p.name));
        if (playParam) {
          postToIframe({
            type: 'ACTION',
            action: playParam.key,
            params: { ...paramValues, [playParam.key]: true },
          });
        }
      }
      return nextPlaying;
    });
  }, [actionParams, paramValues, postToIframe]);

  const handleActionClick = useCallback(
    (key: string) => {
      const action = key.toLowerCase();
      if (/^(?:reset|restart|clear)/i.test(action)) { resetSimulation(); return; }
      if (/^(?:play|start)/i.test(action)) { togglePlay(); return; }
      if (/^(?:pause|stop)/i.test(action)) { togglePlay(); return; }
      postToIframe({
        type: 'ACTION',
        action: key,
        params: { ...paramValues, [key]: true, ...(lesson?.progress !== undefined ? { progress: lesson.progress } : {}) },
      });
    },
    [postToIframe, paramValues, lesson?.progress, resetSimulation, togglePlay]
  );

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
    hasAnimation,
    isFullscreen,
    runtimeError,
    runtimeStatus,
    lesson,
    sandboxSrcDoc,
    handleSliderChange,
    handleToggleChange,
    handleRadioChange,
    handleActionClick,
    resetSimulation,
    explainSimulation: () => {
      setIsPlaying(false);
      void classroomService.explainSimulation(payload.title, itemId);
    },
    togglePlay,
    toggleFullscreen,
    setIsIframeLoaded,
  };
};
