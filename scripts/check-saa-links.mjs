import { readFile, writeFile, mkdir } from 'node:fs/promises';

const source = await readFile(new URL('../src/lib/certification/saa/sources.ts', import.meta.url), 'utf8');
const originals = JSON.parse(await readFile(new URL('../src/lib/certification/saa/original-questions.json', import.meta.url), 'utf8'));
const urls = [...new Set([
  ...[...source.matchAll(/"url":\s*"([^"]+)"/g)].map(match => match[1]),
  ...originals.map(q => q.sourceUrl),
])].filter(Boolean);
const results = [];
let cursor = 0;
async function worker() {
  while (cursor < urls.length) {
    const url = urls[cursor++];
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'follow' });
      const body = await response.text();
      const title = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '';
      const result = { url, status: response.status, finalUrl: response.url, title, checkedAt: new Date().toISOString() };
      results.push(result);
      if (!response.ok || (response.url !== url && new URL(response.url).pathname === '/')) console.log(JSON.stringify(result));
    } catch (error) {
      results.push({ url, status: null, error: String(error), checkedAt: new Date().toISOString() });
      console.log(JSON.stringify(results.at(-1)));
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
await mkdir(new URL('../docs/verification/', import.meta.url), { recursive: true });
await writeFile(new URL('../docs/verification/saa-source-links.json', import.meta.url), JSON.stringify(results.sort((a, b) => a.url.localeCompare(b.url)), null, 2) + '\n');
console.log(`${results.filter(r => r.status >= 200 && r.status < 300).length}/${results.length} sources returned successful HTTP responses. Review redirects and blocked vendor pages in docs/verification/saa-source-links.json. HTTP availability alone does not establish factual correctness.`);
