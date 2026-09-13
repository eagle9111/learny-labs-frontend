import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Learny Labs - AI Tutor & Interactive Learning Platform',
    short_name: 'Learny Labs',
    description: 'The interactive AI voice tutor that helps students understand concepts deeply and ace every subject with step-by-step derivations and adaptive learning.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#111827',
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
