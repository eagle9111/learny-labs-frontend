export interface AppRoute {
  path: string;
  name: string;
  isProtected: boolean;
  includeSidebar: boolean;
  showInNav?: boolean;
}
