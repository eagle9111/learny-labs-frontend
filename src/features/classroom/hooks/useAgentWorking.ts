import { useSyncExternalStore } from 'react';
import { classroomService } from '../services/classroom.service';

const subscribe = (listener: () => void) => classroomService.subscribeAgentWorking(listener);
const getSnapshot = () => classroomService.isAgentWorking();
const getServerSnapshot = () => false;

/** Request completion must rerender the microphone gate even if AIState is unchanged. */
export const useAgentWorking = (): boolean => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
