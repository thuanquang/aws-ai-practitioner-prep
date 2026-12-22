/**
 * Builds the ear-test recordings: `npx tsx scripts/french-ear-audio.ts`.
 *
 * Flags: --no-lookup only copies files, --download-minutes=N caps the copying (default 15).
 *
 * For every word in src/lib/french/ear.ts it keeps up to four Lingua Libre recordings by different
 * native speakers who live in France. Speakers who recorded every word of a pair come first, so a voice
 * does not give the answer away. Recordings not yet copied play from Wikimedia Commons.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { earFile, earSets, earWords } from '../src/lib/french/ear';
import { UA, commonsEntry, commonsMp3, lingualibre, nativeSpeakers, sleep, speakersInFrance, type Recording } from './lingua-libre';

const DIR = 'public/audio/fr-ear';
const MANIFEST = 'src/lib/french/ear-recordings.json';
const VOICES = 4;
const minutes = Number(process.argv.find(arg => arg.startsWith('--download-minutes='))?.split('=')[1] ?? 15);
const file = (entry: string) => path.join(DIR, earFile(entry));

async function main() {
  mkdirSync(DIR, { recursive: true });
  const previous: Record<string, string[]> = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const manifest: Record<string, string[]> = {};
  const save = () => writeFileSync(MANIFEST, `${JSON.stringify(Object.fromEntries(Object.entries(manifest)
    .map(([word, entries]) => [word, entries.map(entry => entry.replace(/^\*/, '')).map(entry => existsSync(file(entry)) ? `*${entry}` : entry)])), null, 1)}\n`);

  if (process.argv.includes('--no-lookup')) Object.assign(manifest, previous);
  else {
    const recordings = lingualibre(earWords);
    const speakers = [...new Set(recordings.map(r => r.speaker))];
    const france = speakersInFrance(speakers), native = nativeSpeakers(speakers);
    const byWord = new Map<string, Map<string, Recording>>(earWords.map(word => [word, new Map()]));
    for (const r of recordings) if (france.has(r.speaker) && native.has(r.speaker) && byWord.has(r.text)) byWord.get(r.text)!.set(r.speaker, r);
    for (const word of earWords) {
      const partners = [...new Set(earSets.flatMap(set => set.groups.filter(group => group.includes(word)).flat()))];
      const covers = (speaker: string) => partners.filter(other => byWord.get(other)!.has(speaker)).length;
      manifest[word] = [...byWord.get(word)!].sort(([a], [b]) => covers(b) - covers(a) || a.localeCompare(b)).slice(0, VOICES).map(([, r]) => commonsEntry(r));
    }
  }
  save();
  console.log(Object.entries(manifest).map(([word, entries]) => `${word}:${entries.length}`).join(' '));

  // One voice per word first, then the second voice, so an early stop still leaves every word covered.
  const queue = Array.from({ length: VOICES }, (_, i) => Object.values(manifest).map(entries => entries[i])).flat()
    .filter(Boolean).map(entry => entry.replace(/^\*/, '')).filter(entry => !existsSync(file(entry)));
  const stopAt = Date.now() + minutes * 60_000;
  let saved = 0;
  for (const entry of queue) {
    while (Date.now() < stopAt) {
      const response = await fetch(commonsMp3(entry), { headers: { 'User-Agent': UA } });
      if (response.ok) { writeFileSync(file(entry), Buffer.from(await response.arrayBuffer())); saved++; save(); break; }
      // A few recordings have no mp3 transcode, so the browser could not play them either.
      if (response.status === 404) { for (const word of Object.keys(manifest)) manifest[word] = manifest[word].filter(item => item.replace(/^\*/, '') !== entry); save(); break; }
      if (response.status !== 429) { console.log(`HTTP ${response.status} for ${entry}`); break; }
      await sleep(1000 * Math.max(Number(response.headers.get('retry-after')) || 0, 60));
    }
    if (Date.now() >= stopAt) break;
    await sleep(4000);
  }
  const used = new Set(Object.values(manifest).flat().map(earFile));
  for (const name of readdirSync(DIR)) if (!used.has(name)) rmSync(path.join(DIR, name));
  save();
  console.log(`Copied ${saved}; ${queue.length - saved} still play from Commons.`);
}

main().catch(error => { console.error(error); process.exit(1); });
