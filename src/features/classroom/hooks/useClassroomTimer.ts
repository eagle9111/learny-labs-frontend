import { useState, useEffect, useRef, useCallback } from 'react';
import { classroomApiService } from '../services/classroom_api.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';
import { classroomService } from '../services/classroom.service';
import { ProjectDocument } from '@/core/interfaces/session.interface';
import { ConnectionStatus, AIState } from '../interfaces/classroom.interface';
import { projectDetailsApiService } from '@/features/project_details/services/project_details_api.service';
import { userTokenStorage } from '@/core/utils/tokenStorage';

interface UseClassroomTimerProps {
  sessionId: string;
  aiState: AIState;
  status: ConnectionStatus;
  isPaused?: boolean;
  onMaxTimeReached: () => void;
}

export const useClassroomTimer = ({
  sessionId,
  aiState,
  status,
  isPaused = false,
  onMaxTimeReached
}: UseClassroomTimerProps) => {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [maxTimeMinutes, setMaxTimeMinutes] = useState<number>(15);
  const [timeConsumedSeconds, setTimeConsumedSeconds] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [sessionName, setSessionName] = useState<string>('');
  const [projectId, setProjectId] = useState<string>('');
  const [projectName, setProjectName] = useState<string>('');
  const [gradeLevel, setGradeLevel] = useState<string>('');
  const [sessionLanguage, setSessionLanguage] = useState<string>('english');
  const [sessionLanguageCode, setSessionLanguageCode] = useState<string>('en-US');
  const [pingTimeoutSeconds, setPingTimeoutSeconds] = useState<number>(20);
  const [sessionTimeoutSeconds, setSessionTimeoutSeconds] = useState<number>(100);
  const [vadInterruptionEnabled, setVadInterruptionEnabled] = useState<boolean>(true);
  const [isFlagged, setIsFlagged] = useState<boolean>(false);

  const lastActiveTimestampRef = useRef<number>(Date.now());
  const isUserSpeakingRef = useRef<boolean>(false);
  const isAiSpeakingRef = useRef<boolean>(false);
  const lastSyncedMinutesRef = useRef<number>(-1);

  // Track user speech, AI audio playback activity & analyzer updates
  useEffect(() => {
    const unsubRecorder = audioRecorderService.subscribeSpeechState((isSpeaking) => {
      isUserSpeakingRef.current = isSpeaking;
      if (isSpeaking) {
        lastActiveTimestampRef.current = Date.now();
      }
    });

    const unsubPlayer = audioPlayerService.subscribePlaying((isPlaying) => {
      isAiSpeakingRef.current = isPlaying;
      if (isPlaying) {
        lastActiveTimestampRef.current = Date.now();
      }
    });

    const unsubAnalyzer = classroomService.subscribeAnalyzer((data) => {
      if (data && data.grade_level) {
        setGradeLevel(data.grade_level);
      }
    });

    return () => {
      unsubRecorder();
      unsubPlayer();
      unsubAnalyzer();
    };
  }, []);

  // Load initial session details (time limit, time consumed, project metadata) without fetching documents API
  useEffect(() => {
    const loadSessionData = async () => {
      try {
        const sessionData = await classroomApiService.fetchSession(sessionId);
        if (sessionData) {
          if (sessionData.name) setSessionName(sessionData.name);
          if (sessionData.max_time_minutes) setMaxTimeMinutes(sessionData.max_time_minutes);
          if (sessionData.is_flagged !== undefined) setIsFlagged(Boolean(sessionData.is_flagged));
          if (sessionData.time_consumed_minutes !== undefined) {
            const consumedSec = Math.floor(sessionData.time_consumed_minutes * 60);
            setTimeConsumedSeconds(consumedSec);
            lastSyncedMinutesRef.current = sessionData.time_consumed_minutes;
            if (sessionData.max_time_minutes && sessionData.time_consumed_minutes >= sessionData.max_time_minutes) {
              setIsCompleted(true);
            }
          }
          if (sessionData.project_id) {
            setProjectId(sessionData.project_id);
            try {
              const projectData = await projectDetailsApiService.fetchProject(sessionData.project_id);
              if (projectData) {
                if (projectData.name) setProjectName(projectData.name);
                if (projectData.language) setSessionLanguage(projectData.language);
                if (projectData.grade_level) setGradeLevel(projectData.grade_level);
                if (projectData.ping_timeout_seconds !== undefined) setPingTimeoutSeconds(projectData.ping_timeout_seconds);
                if (projectData.session_timeout_seconds !== undefined) setSessionTimeoutSeconds(projectData.session_timeout_seconds);
                if (projectData.vad_interruption !== undefined) setVadInterruptionEnabled(projectData.vad_interruption);
                
                // Map language to BCP47 code
                const langMap: Record<string, string> = {
                  english: 'en-US',
                  spanish: 'es-ES',
                  french: 'fr-FR',
                  german: 'de-DE',
                  arabic: 'ar-SA'
                };
                const code = langMap[projectData.language.toLowerCase()] || 'en-US';
                setSessionLanguageCode(code);
              }
            } catch (err) {
              console.error('Failed to load project details for session:', err);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load session details in classroom:', err);
      } finally {
        setIsLoaded(true);
      }
    };
    
    loadSessionData();
  }, [sessionId]);

  const fetchDocuments = async (): Promise<boolean> => {
    try {
      const docs = await classroomApiService.fetchSessionDocuments(sessionId);
      setDocuments(docs);
      return true;
    } catch (err) {
      console.error('Failed to fetch session documents on drawer open:', err);
      return false;
    }
  };

  const timeConsumedSecondsRef = useRef<number>(0);

  useEffect(() => {
    timeConsumedSecondsRef.current = timeConsumedSeconds;
  }, [timeConsumedSeconds]);

  // Sync consumed minutes to backend DB helper
  const syncConsumedTimeToDb = (seconds: number): Promise<unknown> => {
    const minutes = parseFloat((seconds / 60).toFixed(2));
    if (minutes > lastSyncedMinutesRef.current && sessionId) {
      lastSyncedMinutesRef.current = minutes;
      return classroomApiService.updateSession(sessionId, { time_consumed_minutes: minutes }).catch((err) => {
        console.warn('[ClassroomTimer] Failed to persist consumed time:', err);
      });
    }
    return Promise.resolve();
  };

  // Immediate sync when session is paused (e.g., auto-pause on inactivity timeout)
  useEffect(() => {
    if (isPaused && timeConsumedSecondsRef.current > 0) {
      syncConsumedTimeToDb(timeConsumedSecondsRef.current);
    }
  }, [isPaused]);

  // Sync un-persisted time on exit / unmount
  useEffect(() => {
    return () => {
      syncConsumedTimeToDb(timeConsumedSecondsRef.current);
    };
  }, [sessionId]);

  // Sync on tab close or page navigation using keepalive fetch
  useEffect(() => {
    const handleBeforeUnload = () => {
      const seconds = timeConsumedSecondsRef.current;
      const minutes = parseFloat((seconds / 60).toFixed(2));
      if (minutes > lastSyncedMinutesRef.current && sessionId) {
        lastSyncedMinutesRef.current = minutes;
        try {
          const token = userTokenStorage.get();
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
          fetch(`${apiUrl}/sessions/${sessionId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify({ time_consumed_minutes: minutes }),
            keepalive: true,
            credentials: 'include'
          }).catch(() => {});
        } catch {}
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [sessionId]);

  // Session Time Tracker & Database Persistence
  // Ticks when session is connected, loaded, not completed, not in setup, and NOT paused.
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!isCompleted && isLoaded && status === 'connected' && aiState !== AIState.SETUP && !isPaused) {
      interval = setInterval(() => {
        setTimeConsumedSeconds((prev) => {
          const next = prev + 1;

          // Sync consumed time to database every 10 seconds or on full minute increments
          if (next % 10 === 0) {
            syncConsumedTimeToDb(next);
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [aiState, sessionId, isCompleted, isLoaded, status, isPaused]);

  // Handle Max Time Expiration
  useEffect(() => {
    if (!isLoaded || isCompleted) return;
    if (timeConsumedSeconds >= maxTimeMinutes * 60 && maxTimeMinutes > 0) {
      setIsCompleted(true);
      onMaxTimeReached();
    }
  }, [timeConsumedSeconds, maxTimeMinutes, isCompleted, isLoaded, onMaxTimeReached]);

  const addDocument = (doc: ProjectDocument) => {
    setDocuments((prev) => [...prev, doc]);
  };

  const removeDocument = async (index: number) => {
    const docToRemove = documents[index];
    if (docToRemove && docToRemove.id) {
      try {
        await classroomApiService.deleteDocument(docToRemove.id);
      } catch (err) {
        return;
      }
    }
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const flushConsumedTimeToDb = useCallback(async () => {
    return syncConsumedTimeToDb(timeConsumedSecondsRef.current);
  }, [sessionId]);

  return {
    documents,
    maxTimeMinutes,
    timeConsumedSeconds,
    setTimeConsumedSeconds,
    isCompleted,
    isLoaded,
    setIsCompleted,
    sessionName,
    projectId,
    projectName,
    gradeLevel,
    sessionLanguage,
    sessionLanguageCode,
    fetchDocuments,
    addDocument,
    removeDocument,
    pingTimeoutSeconds,
    sessionTimeoutSeconds,
    vadInterruptionEnabled,
    isFlagged,
    flushConsumedTimeToDb,
  };
};
