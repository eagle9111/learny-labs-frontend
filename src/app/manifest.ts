import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Learny Labs - AI Tutor & Smart Blackboard',
    short_name: 'Learny Labs',
    description: 'The smart AI tutor with an interactive voice blackboard that helps students understand concepts deeply and ace every subject.',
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
