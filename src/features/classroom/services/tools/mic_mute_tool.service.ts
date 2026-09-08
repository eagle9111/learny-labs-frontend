export class MicMuteToolService {
  public execute(currentState: boolean): boolean {
    return !currentState;
  }
}

export const micMuteToolService = new MicMuteToolService();
