/** Lingua Libre and Wikimedia Commons helpers shared by the French audio scripts. */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export const UA = 'french-course-audio/1.0 (personal study app)';
const LL_SPARQL = 'https://lingualibre.org/bigdata/namespace/wdq/sparql';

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

export type Recording = { text: string; file: string; speaker: string };

export function lingualibre(spoken: string[]): Recording[] {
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
export function speakersInFrance(speakers: string[]): Set<string> {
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

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Commons keeps a file under a path built from the md5 of its name; the mp3 transcode sits beside it. */
export function commonsMp3(entry: string): string {
  const path = entry.split('/').slice(1).join('/');
  return `https://upload.wikimedia.org/wikipedia/commons/transcoded/${path}/${path.split('/').pop()}.mp3`;
}

export function commonsEntry(recording: Recording): string {
  const name = recording.file.replace(/ /g, '_');
  const md5 = createHash('md5').update(name).digest('hex');
  const prefix = 'LL-Q150 (fra)-';
  const suffix = `-${recording.text}.wav`;
  const speaker = recording.file.startsWith(prefix) && recording.file.endsWith(suffix)
    ? recording.file.slice(prefix.length, -suffix.length) : recording.file.split('-')[2];
  return `${speaker.replace(/\//g, ' ')}/${md5[0]}/${md5.slice(0, 2)}/${encodeURIComponent(name)}`;
}

/** Speakers who say French is their native language (level "native" on their Lingua Libre profile). */
export function nativeSpeakers(speakers: string[]): Set<string> {
  const native = new Set<string>();
  for (let i = 0; i < speakers.length; i += 40) {
    const values = speakers.slice(i, i + 40).map(id => `<https://lingualibre.org/entity/${id}>`).join(' ');
    for (const row of sparql(LL_SPARQL, `PREFIX p: <https://lingualibre.org/prop/> PREFIX ps: <https://lingualibre.org/prop/statement/> PREFIX pq: <https://lingualibre.org/prop/qualifier/>
SELECT ?s WHERE { VALUES ?s { ${values} } ?s p:P4 ?st . ?st ps:P4 <https://lingualibre.org/entity/Q21> ; pq:P16 <https://lingualibre.org/entity/Q15> }`)) native.add(row.s.value.split('/').pop()!);
  }
  return native;
}
