import { fetchUserSessions } from '@/core/services/session.service';
import { Session } from '@/core/interfaces/session.interface';

export const sessionsDashboardApiService = {
  fetchUserSessions: async (): Promise<Session[]> => {
    return await fetchUserSessions();
  }
};
