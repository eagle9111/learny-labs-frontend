import { AIState, ConnectionStatus } from '../../../interfaces/classroom.interface';
import styles from '../ClassroomBorder.module.css';

export const useClassroomBorder = (
  aiState: AIState,
  status: ConnectionStatus = 'connected'
) => {
  const getBorderClass = () => {
    switch (aiState) {
      case AIState.SETUP: return styles.stateSetup;
      case AIState.LISTENING: return styles.stateListening;
      case AIState.THINKING: return styles.stateThinking;
      case AIState.SPEAKING: return styles.stateSpeaking;
      default: return styles.stateListening;
    }
  };

  const isConnecting = status === 'connecting';
  const isDisconnected = status === 'disconnected';
  const isCompleted = status === 'completed';

  return {
    borderClass: getBorderClass(),
    isConnecting,
    isDisconnected,
    isCompleted,
  };
};
