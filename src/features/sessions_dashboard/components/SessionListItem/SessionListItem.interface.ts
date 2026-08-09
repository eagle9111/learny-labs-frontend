import { Project } from '@/core/interfaces/session.interface';

export interface SessionListItemProps {
  project: Project;
  onClick: () => void;
}
