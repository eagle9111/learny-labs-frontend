import { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const isWorkspace = host.startsWith('workspace.') || host.startsWith('workspace:');
  const isAdmin = host.startsWith('admin.') || host.startsWith('admin:');

  if (isWorkspace || isAdmin) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: ['/'],
        },
      ],
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/features', '/pricing', '/contact', '/login', '/privacy', '/terms', '/*.txt'],
        disallow: ['/classroom/', '/sessions/', '/admin/', '/api/'],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended'],
        allow: ['/', '/features', '/pricing', '/contact', '/login', '/privacy', '/terms'],
        disallow: ['/classroom/', '/sessions/', '/admin/', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
