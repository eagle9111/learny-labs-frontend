import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: [
    '10.148.109.96',
    'kristan-prickliest-ezekiel.ngrok-free.dev',
    'learnylabs.vercel.app',
    'admin.localhost:3000',
    'admin.localhost',
    'workspace.localhost:3000',
    'workspace.localhost',
    'localhost:3000',
    'localhost',
    'workspace.lvh.me:3000',
    'workspace.lvh.me',
    'admin.lvh.me:3000',
    'admin.lvh.me',
    'lvh.me:3000',
    'lvh.me',
  ],

  // Standard defensive security headers and Google popup support
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=()',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
    ];
  },
};

export default nextConfig;