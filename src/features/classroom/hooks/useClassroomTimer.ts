import { useState, useEffect, useRef } from 'react';
import { classroomApiService } from '../services/classroom_api.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';
import { classroomService } from '../services/classroom.service';
import { ProjectDocument } from '@/core/interfaces/session.interface';
import { ConnectionStatus, AIState } from '../interfaces/classroom.interface';
import { projectDetailsApiService } from '@/features/project_details/services/project_details_api.service';

interface UseClassroomTimerProps {
  sessionId: string;
  aiState: AIState;
  status: ConnectionStatus;
  onMaxTimeReached: () => void;
}

export const useClassroomTimer = ({ sessionId, aiState, status, onMaxTimeReached }: UseClassroomTimerProps) => {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [maxTimeMinutes, setMaxTimeMinutes] = useState<number>(15);
  const [timeConsumedSeconds, setTimeConsumedSeconds] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [sessionName, setSessionName] = useState<string>('');
  const [projectId, setProjectId] = useState<string>('');
  const [gradeLevel, setGradeLevel] = useState<string>('');
  const [sessionLanguage, setSessionLanguage] = useState<string>('english');
  const [sessionLanguageCode, setSessionLanguageCode] = useState<string>('en-US');
  const [pingTimeoutSeconds, setPingTimeoutSeconds] = useState<number>(20);
  const [sessionTimeoutSeconds, setSessionTimeoutSeconds] = useState<number>(100);
  const [vadInterruptionEnabled, setVadInterruptionEnabled] = useState<boolean>(true);
  const [agentMode, setAgentMode] = useState<string>('normal');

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
          if (sessionData.time_consumed_minutes !== undefined) {
            const consumedSec = sessionData.time_consumed_minutes * 60;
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
                if (projectData.language) setSessionLanguage(projectData.language);
                if (projectData.grade_level) setGradeLevel(projectData.grade_level);
                if (projectData.ping_timeout_seconds !== undefined) setPingTimeoutSeconds(projectData.ping_timeout_seconds);
                if (projectData.session_timeout_seconds !== undefined) setSessionTimeoutSeconds(projectData.session_timeout_seconds);
                if (projectData.vad_interruption !== undefined) setVadInterruptionEnabled(projectData.vad_interruption);
                if (projectData.agent_mode) setAgentMode(projectData.agent_mode);
                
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

  // Sync un-persisted minutes on exit / unmount
  useEffect(() => {
    return () => {
      const finalMinutes = Math.floor(timeConsumedSecondsRef.current / 60);
      if (finalMinutes > lastSyncedMinutesRef.current && lastSyncedMinutesRef.current >= 0) {
        classroomApiService.updateSession(sessionId, { time_consumed_minutes: finalMinutes }).catch(() => {});
      }
    };
  }, [sessionId]);

  // Session Time Tracker & Database Persistence (ONLY ticks when status === 'connected' and silent < 30s)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!isCompleted && isLoaded && status === 'connected' && aiState !== AIState.SETUP) {
      interval = setInterval(() => {
        // Keep activity timestamp fresh while active speech or playback occurs
        if (isUserSpeakingRef.current || isAiSpeakingRef.current) {
          lastActiveTimestampRef.current = Date.now();
        }

        const silentDurationMs = Date.now() - lastActiveTimestampRef.current;
        const isSilentOver30s = silentDurationMs >= 30000;

        // Skip incrementing time calculation if completely silent for > 30 seconds or disconnected
        if (isSilentOver30s) {
          return;
        }

        setTimeConsumedSeconds((prev) => {
          const next = prev + 1;
          const newMinutes = Math.floor(next / 60);

          // Sync consumed time to database when full minute increments
          if (newMinutes > lastSyncedMinutesRef.current) {
            lastSyncedMinutesRef.current = newMinutes;
            classroomApiService.updateSession(sessionId, { time_consumed_minutes: newMinutes }).catch(() => {});
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [aiState, sessionId, isCompleted, isLoaded, status]);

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
    gradeLevel,
    sessionLanguage,
    sessionLanguageCode,
    fetchDocuments,
    addDocument,
    removeDocument,
    pingTimeoutSeconds,
    sessionTimeoutSeconds,
    vadInterruptionEnabled,
    agentMode
  };
};
