import { AppRoute } from './interfaces';

export const APP_ROUTES: AppRoute[] = [
  { path: '/', name: 'Projects', isProtected: true, includeSidebar: true },
  { path: '/sessions/new', name: 'New Session', isProtected: true, includeSidebar: false, showInNav: false },
  { path: '/login', name: 'Login', isProtected: false, includeSidebar: false },
];
