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
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { courseSpeakables } from '../src/lib/french/pronounce-course';
import { audioId } from '../src/lib/french/pronounce';

const AUDIO_DIR = 'public/audio/fr';
const MANIFEST = 'src/lib/french/pronunciations.json';
const UA = 'french-course-audio/1.0 (personal study app)';
const LL_SPARQL = 'https://lingualibre.org/bigdata/namespace/wdq/sparql';
/** Skip the Lingua Libre lookup, for a re-run that only needs downloads. */
const noLookup = process.argv.includes('--no-lookup');
/** How long to spend copying recordings. Wikimedia throttles scripted downloads, so each run copies some. */
const downloadMinutes = Number(process.argv.find(arg => arg.startsWith('--download-minutes='))?.split('=')[1] ?? 15);

/** SPARQL through curl: the endpoint drops long GET queries and Node's POST body. */
function sparql(endpoint: string, query: string): Record<string, { value: string }>[] {
  const file = path.join(tmpdir(), `fr-audio-${process.pid}.rq`);
  writeFileSync(file, query);
  for (let attempt = 0; attempt < 4; attempt++) {
    const out = execFileSync('curl', ['-s', '-A', UA, '-H', 'Accept: application/sparql-results+json', '--data-urlencode', `query@${file}`, endpoint], { encoding: 'utf8', maxBuffer: 1e8 });
    try { return JSON.parse(out).results.bindings; } catch { execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},5000)']); }
  }
  throw new Error(`SPARQL failed at ${endpoint}`);
}

type Recording = { text: string; file: string; speaker: string };

function lingualibre(spoken: string[]): Recording[] {
  const variants = new Set<string>();
  for (const text of spoken) {
    variants.add(text).add(text.toLowerCase()).add(text.replace(/'/g, '’')).add(text.toLowerCase().replace(/'/g, '’'));
    variants.add(text.replace(/[?!.]+$/, '').trim());
  }
  const all = [...variants];
  const recordings: Recording[] = [];
  for (let i = 0; i < all.length; i += 20) {
    const values = all.slice(i, i + 20).map(value => JSON.stringify(value)).join(' ');
    const rows = sparql(LL_SPARQL, `PREFIX prop: <https://lingualibre.org/prop/direct/>
PREFIX entity: <https://lingualibre.org/entity/>
SELECT ?text ?file ?speaker WHERE { VALUES ?text { ${values} }
  ?rec prop:P2 entity:Q2 ; prop:P4 entity:Q21 ; prop:P7 ?text ; prop:P3 ?file ; prop:P5 ?speaker . }`);
    for (const row of rows) recordings.push({
      text: row.text.value, speaker: row.speaker.value.split('/').pop()!,
      file: decodeURIComponent(row.file.value.split('Special:FilePath/')[1]),
    });
    process.stdout.write(`\rLingua Libre lookup ${Math.min(i + 20, all.length)}/${all.length}`);
  }
  console.log();
  return recordings;
}

/** Speakers whose place of residence (on Wikidata) is in France. */
function speakersInFrance(speakers: string[]): Set<string> {
  const places = new Map<string, string>();
  for (let i = 0; i < speakers.length; i += 40) {
    const values = speakers.slice(i, i + 40).map(id => `<https://lingualibre.org/entity/${id}>`).join(' ');
    for (const row of sparql(LL_SPARQL, `PREFIX prop: <https://lingualibre.org/prop/direct/>
SELECT ?s ?place WHERE { VALUES ?s { ${values} } ?s prop:P14 ?place }`)) places.set(row.s.value.split('/').pop()!, row.place.value);
  }
  const qids = [...new Set([...places.values()].filter(place => /^Q\d+$/.test(place)))];
  const french = new Set<string>(['Q142']);
  for (let i = 0; i < qids.length; i += 100) {
    for (const row of sparql('https://query.wikidata.org/sparql', `SELECT ?p WHERE { VALUES ?p { ${qids.slice(i, i + 100).map(q => `wd:${q}`).join(' ')} } ?p wdt:P17 wd:Q142 }`)) french.add(row.p.value.split('/').pop()!);
  }
  return new Set([...places].filter(([, place]) => french.has(place)).map(([speaker]) => speaker));
}

/** Commons keeps a file under a path built from the md5 of its name; the mp3 transcode sits beside it. */
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function commonsMp3(entry: string): string {
  const path = entry.split('/').slice(1).join('/');
  return `https://upload.wikimedia.org/wikipedia/commons/transcoded/${path}/${path.split('/').pop()}.mp3`;
}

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

function commonsEntry(recording: Recording): string {
  const name = recording.file.replace(/ /g, '_');
  const md5 = createHash('md5').update(name).digest('hex');
  const prefix = 'LL-Q150 (fra)-';
  const suffix = `-${recording.text}.wav`;
  const speaker = recording.file.startsWith(prefix) && recording.file.endsWith(suffix)
    ? recording.file.slice(prefix.length, -suffix.length) : recording.file.split('-')[2];
  return `${speaker.replace(/\//g, ' ')}/${md5[0]}/${md5.slice(0, 2)}/${encodeURIComponent(name)}`;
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
