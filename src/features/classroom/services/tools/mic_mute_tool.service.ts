import { audioRecorderService } from '../audio_recorder.service';

export class MicMuteToolService {
  public execute(currentState: boolean): boolean {
    const nextState = !currentState;
    audioRecorderService.setMuted(nextState);
    return nextState;
  }
}

export const micMuteToolService = new MicMuteToolService();
