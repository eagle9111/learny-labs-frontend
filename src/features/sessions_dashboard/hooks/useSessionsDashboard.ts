import { useState, useEffect, useCallback } from 'react';
import { Session } from '@/core/interfaces/session.interface';
import { sessionsDashboardApiService } from '../services/sessions_dashboard_api.service';
import { useAuth } from '@/core/auth/AuthProvider';

export const useSessionsDashboard = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const loadSessions = useCallback(() => {
    if (!user) return;
    setIsLoading(true);
    sessionsDashboardApiService.fetchUserSessions()
      .then((data) => setSessions(data))
      .catch((err) => {
        // Interceptor handles session expiration and redirection on 401
        if (err?.response?.status !== 401) {
          console.error("Failed to load sessions:", err);
        }
      })
      .finally(() => setIsLoading(false));
  }, [user]);

  useEffect(() => {
    if (user) {
      loadSessions();
    }
  }, [loadSessions, user]);

  return {
    state: {
      sessions,
      isLoading,
    },
    actions: {
      loadSessions,
    },
  };
};
