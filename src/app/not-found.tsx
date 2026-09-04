import dynamic from 'next/dynamic';

const NotFoundContent = dynamic(
  () => import('@/core/shared/components/NotFoundContent/NotFoundContent')
);

export default function NotFound() {
  return <NotFoundContent />;
}
