import React from 'react';
export function JsonLd() {
  const url = process.env.NEXT_PUBLIC_APP_URL || 'https://learny-labs.com';
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${url}/#organization`, name: 'Learny Labs', url, logo: `${url}/icon.png` },
      { '@type': 'WebSite', name: 'Learny Labs', url, publisher: { '@id': `${url}/#organization` } },
      { '@type': 'Product', name: 'Learny Labs', url, image: `${url}/images/learning-board-og.png`, brand: { '@id': `${url}/#organization` }, description: 'A personal AI learning tutor with voice lessons, a classroom board, quizzes, and your own study materials.' },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />;
}
