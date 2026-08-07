import { audioRecorderService } from '../audio_recorder.service';
import { audioPlayerService } from '../audio_player.service';
import { classroomService } from '../classroom.service';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

import { classroomApiService } from '../classroom_api.service';

export class SessionEndToolService {
  public execute(router: AppRouterInstance, sessionId: string, projectId?: string | null): void {
    // Notify the backend that the session is completed to trigger reports
    classroomApiService.completeSession(sessionId).catch(console.error);
    
    audioRecorderService.stop();
    audioPlayerService.cleanup();
    classroomService.cleanup();
    if (projectId) {
      router.push(`/sessions/${projectId}`);
    } else {
      router.push('/');
    }
  }
}

export const sessionEndToolService = new SessionEndToolService();
