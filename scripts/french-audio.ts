/**
 * Builds the French pronunciation manifest and audio: `npx tsx scripts/french-audio.ts`.
 *
 * Flags: --no-lookup skips the Lingua Libre lookup, --download-minutes=N caps time spent
 * copying recordings (default 15). Recordings not yet copied play from Wikimedia Commons, so
 * a run can stop at any point.
 *
 * 1. Collects every italic French item the course shows (src/lib/french/pronounce-course.ts).
 * 2. Human first: looks each one up on Lingua Libre, keeps recordings by speakers who live in
 *    France and prefers the speaker who covers the most items (one consistent voice). It saves
 *    the Commons mp3 transcode slowly, because Wikimedia throttles scripted downloads.
 *    Recordings are CC BY-SA; the manifest keeps the speaker and Commons path for the credit.
 * 3. Marks the rest (mostly phrases) as generated: the site speaks them on first play through
 *    /api/french/say with the deployment's OpenAI key, and the CDN keeps the clip.
 * 4. Writes public/audio/fr/<id>.mp3 and src/lib/french/pronunciations.json. Re-running only
 *    fetches what is missing, and drops files no longer used.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { courseSpeakables } from '../src/lib/french/pronounce-course';
import { audioId } from '../src/lib/french/pronounce';
import { UA, commonsEntry, commonsMp3, lingualibre, sleep, speakersInFrance, type Recording } from './lingua-libre';

const AUDIO_DIR = 'public/audio/fr';
const MANIFEST = 'src/lib/french/pronunciations.json';
/** Skip the Lingua Libre lookup, for a re-run that only needs downloads. */
const noLookup = process.argv.includes('--no-lookup');
/** How long to spend copying recordings. Wikimedia throttles scripted downloads, so each run copies some. */
const downloadMinutes = Number(process.argv.find(arg => arg.startsWith('--download-minutes='))?.split('=')[1] ?? 15);

/** One file at a time, a few seconds apart, waiting out every 429. */
async function downloadHuman(entries: [string, string][], fileFor: (key: string) => string) {
  let saved = 0;
  const stopAt = Date.now() + downloadMinutes * 60_000;
  for (const [key, entry] of entries) {
    if (Date.now() > stopAt) { console.log(`Download time is up; ${entries.length - saved} recordings still play from Commons.`); return; }
    for (let attempt = 0; attempt < 20; attempt++) {
      const response = await fetch(commonsMp3(entry), { headers: { 'User-Agent': UA } });
      if (response.ok) { writeFileSync(fileFor(key), Buffer.from(await response.arrayBuffer())); saved++; break; }
      if (response.status === 404) { console.log(`\nNo transcode for ${key}`); break; }
      if (Date.now() > stopAt) break;
      await sleep(1000 * Math.max(Number(response.headers.get('retry-after')) || 0, 60));
    }
    console.log(`Downloaded ${saved}/${entries.length}`);
    await sleep(4000);
  }
}

async function main() {
  const items = courseSpeakables();
  const ids = new Map<string, string>();
  for (const key of items.keys()) {
    const id = audioId(key);
    if (ids.has(id)) throw new Error(`Audio id collision: "${key}" and "${ids.get(id)}"`);
    ids.set(id, key);
  }
  mkdirSync(AUDIO_DIR, { recursive: true });
  const previous: Record<string, string> = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
  const manifest: Record<string, string> = {};
  const fileFor = (key: string) => path.join(AUDIO_DIR, `${audioId(key)}.mp3`);
  for (const key of items.keys()) if (key in previous) manifest[key] = previous[key].replace(/^\*/, '');
  // A "*" marks a recording already copied into public/audio/fr.
  const save = () => {
    const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b, 'fr'))
      .map(([key, entry]) => [key, entry && existsSync(fileFor(key)) ? `*${entry}` : entry]));
    writeFileSync(MANIFEST, `${JSON.stringify(sorted, null, 1)}\n`);
  };
  const missing = [...items].filter(([key]) => !(key in manifest));
  console.log(`${items.size} items, ${items.size - missing.length} already have audio, ${missing.length} to fetch.`);

  // Human recordings.
  if (missing.length && !noLookup) {
    const recordings = lingualibre(missing.map(([, spoken]) => spoken));
    const france = speakersInFrance([...new Set(recordings.map(r => r.speaker))]);
    const coverage = new Map<string, number>();
    for (const r of recordings) if (france.has(r.speaker)) coverage.set(r.speaker, (coverage.get(r.speaker) ?? 0) + 1);
    const byText = new Map<string, Recording[]>();
    for (const r of recordings) {
      if (!france.has(r.speaker)) continue;
      const key = r.text.replace(/’/g, "'").toLowerCase().replace(/[?!.]+$/, '').trim();
      byText.set(key, [...(byText.get(key) ?? []), r]);
    }
    let saved = 0;
    for (const [key] of missing) {
      const [best] = (byText.get(key) ?? []).sort((a, b) => (coverage.get(b.speaker) ?? 0) - (coverage.get(a.speaker) ?? 0));
      if (!best) continue;
      manifest[key] = commonsEntry(best);
      saved++;
    }
    console.log(`Human recordings found: ${saved}`);
    save();
  }
  // Everything else is generated by the site on first play.
  if (!noLookup) for (const [key] of items) if (!(key in manifest)) manifest[key] = '';
  save();
  await downloadHuman(Object.entries(manifest).filter(([key, entry]) => entry !== '' && !existsSync(fileFor(key))), fileFor);

  // Drop files nothing points to any more.
  const used = new Set(Object.keys(manifest).filter(key => manifest[key] !== '').map(key => `${audioId(key)}.mp3`));
  for (const file of readdirSync(AUDIO_DIR)) if (!used.has(file)) rmSync(path.join(AUDIO_DIR, file));
  save();
  const human = Object.values(manifest).filter(Boolean).length;
  const remote = Object.keys(manifest).filter(key => manifest[key] !== '' && !existsSync(fileFor(key))).length;
  console.log(`Manifest: ${Object.keys(manifest).length} items, ${human} human (${remote} still played from Commons), ${Object.keys(manifest).length - human} generated, ${items.size - Object.keys(manifest).length} without audio.`);
}

main().catch(error => { console.error(error); process.exit(1); });
