import { Project } from '@/core/interfaces/session.interface';

export interface SessionCardProps {
  project: Project;
  onClick: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}
