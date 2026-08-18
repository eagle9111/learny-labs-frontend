import { AppRoute } from './interfaces';

export const APP_ROUTES: AppRoute[] = [
  { path: '/', name: 'Workspace', isProtected: true, includeSidebar: true, includeTopBar: true },
  { path: '/login', name: 'Login', isProtected: false, includeSidebar: false },
];
