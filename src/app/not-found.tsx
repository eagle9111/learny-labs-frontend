'use client';

import dynamic from 'next/dynamic';

const NotFoundContent = dynamic(
  () => import('@/core/shared/components/NotFoundContent/NotFoundContent').then((mod) => mod.NotFoundContent),
  { ssr: false }
);

export default function NotFound() {
  return <NotFoundContent />;
}
