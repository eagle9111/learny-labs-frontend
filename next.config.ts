import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
  ],

  // Add the headers function to allow Google's popup to communicate with your app
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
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