import { Home, Circle, LucideIcon } from 'lucide-react';

export interface SidebarRoute {
  path: string;
  name: string;
  icon: LucideIcon;
}

export const SIDEBAR_ROUTES: SidebarRoute[] = [
  { path: '/', name: 'Home', icon: Home },
];
