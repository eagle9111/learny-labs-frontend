import { useCallback, useEffect, useRef, useState } from 'react';
import { AIState } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';

/** Keep initial preparation visible until the first response starts or the request settles. */
export const useClassroomSetup = (sessionId: string) => {
  const [readySessionId, setReadySessionId] = useState<string | null>(null);
  const activeSessionRef = useRef(sessionId);
  const initialTurnSessionRef = useRef<string | null>(null);

  useEffect(() => {
    activeSessionRef.current = sessionId;
    initialTurnSessionRef.current = null;
    return classroomService.subscribeState((state) => {
      if (initialTurnSessionRef.current === sessionId && state === AIState.SPEAKING) {
        setReadySessionId(sessionId);
      }
    });
  }, [sessionId]);

  const runInitialTurn = useCallback(async (send: () => Promise<void>) => {
    initialTurnSessionRef.current = sessionId;
    try {
      await send();
    } finally {
      // Completion, failure, or interruption must not leave a blocking loader behind.
      if (activeSessionRef.current === sessionId) setReadySessionId(sessionId);
    }
  }, [sessionId]);

  return { isSettingUpEnvironment: readySessionId !== sessionId, runInitialTurn };
};
