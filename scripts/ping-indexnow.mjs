/**
 * Pings the IndexNow API to notify Bing, Yandex, and Microsoft Copilot of site updates.
 */

const HOST = 'learny-labs.com';
const KEY = 'e8f4c2a19b7d4e3f8a0b1c2d3e4f5a6b';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URLS = [
  `https://${HOST}/`,
  `https://${HOST}/pricing`,
  `https://${HOST}/login`,
  `https://${HOST}/contact`,
  `https://${HOST}/terms`,
  `https://${HOST}/privacy`,
];

async function pingIndexNow() {
  console.log(`📡 [IndexNow] Submitting ${URLS.length} URLs to Bing / IndexNow...`);

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: URLS,
  };

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 200 || res.status === 202) {
      console.log(`✅ [IndexNow] Success! Response status: ${res.status} (${res.statusText || 'Accepted'})`);
      console.log(`   Bing, Copilot & DuckDuckGo have been notified to crawl Learny Labs.`);
    } else {
      const text = await res.text();
      console.warn(`⚠️ [IndexNow] Response (${res.status}): ${text}`);
    }
  } catch (err) {
    console.error(`❌ [IndexNow] Error submitting to IndexNow:`, err);
  }
}

pingIndexNow();
