
'use client';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { GoogleOAuthWrapper } from '@/features/auth/components/GoogleOAuthWrapper/GoogleOAuthWrapper';
import { PaymentReturnListener } from '@/features/payment/components/PaymentReturnListener/PaymentReturnListener';
const AppLayout = dynamic(() => import('../AppLayout/AppLayout').then(module => module.AppLayout));
const publicRoutes = new Set(['/', '/login', '/contact', '/pricing', '/privacy', '/terms', '/refund', '/design']);
export function SiteLayout({ children, isWorkspaceSubdomain }: { children: React.ReactNode; isWorkspaceSubdomain: boolean }) {
  const pathname = usePathname();
  if (!isWorkspaceSubdomain && publicRoutes.has(pathname)) return <><PaymentReturnListener />{children}</>;
  return <GoogleOAuthWrapper><AppLayout isWorkspaceSubdomain={isWorkspaceSubdomain}>{children}</AppLayout></GoogleOAuthWrapper>;
}
