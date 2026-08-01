import { audioRecorderService } from '../audio_recorder.service';
import { audioPlayerService } from '../audio_player.service';
import { classroomService } from '../classroom.service';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

export class SessionEndToolService {
  public execute(router: AppRouterInstance, projectId?: string | null): void {
    audioRecorderService.stop();
    audioPlayerService.cleanup();
    classroomService.cleanup();
    if (projectId) {
      router.push(`/sessions/${projectId}/options`);
    } else {
      router.push('/');
    }
  }
}

export const sessionEndToolService = new SessionEndToolService();
