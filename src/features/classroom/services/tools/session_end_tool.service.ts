import { audioRecorderService } from '../audio_recorder.service';
import { audioPlayerService } from '../audio_player.service';
import { classroomService } from '../classroom.service';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

import { classroomApiService } from '../classroom_api.service';

export class SessionEndToolService {
  public async execute(router: AppRouterInstance, sessionId: string, projectId?: string | null): Promise<void> {
    // Notify the backend that the session is completed to trigger reports
    classroomApiService.completeSession(sessionId).catch(console.error);
    
    audioRecorderService.stop();
    audioPlayerService.cleanup();
    classroomService.cleanup();

    if (projectId) {
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('learny_pending_session_review', sessionId);
        }
      } catch (err) {
        console.warn('[SessionEndToolService] Could not set pending review session in storage:', err);
      }

      try {
        const { useProjectDetailsStore } = await import('@/features/project_details/store/projectDetailsStore');
        useProjectDetailsStore.getState().refreshSessions();
      } catch (err) {
        console.warn('[SessionEndToolService] Failed to trigger session refresh:', err);
      }
      router.push(`/sessions/${projectId}`);
    } else {
      router.push('/');
    }
  }
}

export const sessionEndToolService = new SessionEndToolService();
