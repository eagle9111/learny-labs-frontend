import { classroomService } from '../classroom.service';
import { audioPlayerService } from '../audio_player.service';

export class AiCutoffToolService {
  public execute(): void {
    console.log('[AiCutoffTool] Cutting off AI response and TTS');
    classroomService.interruptCurrentResponse();
    audioPlayerService.stopAndClear();
  }
}

export const aiCutoffToolService = new AiCutoffToolService();
