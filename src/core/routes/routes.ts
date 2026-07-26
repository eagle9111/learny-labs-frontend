import { AppRoute } from './interfaces';

export const APP_ROUTES: AppRoute[] = [
  { path: '/', name: 'Home', isProtected: true, includeSidebar: true },
  { path: '/sessions/new', name: 'New Session', isProtected: true, includeSidebar: true, showInNav: false },
  { path: '/login', name: 'Login', isProtected: false, includeSidebar: false },
];
