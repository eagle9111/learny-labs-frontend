import { AppRoute } from './interfaces';

export const APP_ROUTES: AppRoute[] = [
  { path: '/', name: 'Projects', isProtected: true, includeSidebar: true, includeTopBar: true },
  { path: '/exams/generator', name: 'New Exam', isProtected: true, includeSidebar: true, showInNav: false, includeTopBar: true, backUrl: '/exams' },
  { path: '/exams', name: 'Exams', isProtected: true, includeSidebar: true, includeTopBar: true },
  { path: '/sessions/new', name: 'New Session', isProtected: true, includeSidebar: true, showInNav: false },
  { path: '/login', name: 'Login', isProtected: false, includeSidebar: false  },
];
