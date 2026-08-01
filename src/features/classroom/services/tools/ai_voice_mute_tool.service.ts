import { audioPlayerService } from '../audio_player.service';

export class AiVoiceMuteToolService {
  public execute(currentState: boolean): boolean {
    const nextState = !currentState;
    audioPlayerService.setMuted(nextState);
    return nextState;
  }
}

export const aiVoiceMuteToolService = new AiVoiceMuteToolService();
