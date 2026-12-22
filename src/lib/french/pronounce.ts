/**
 * Which italic bits of course text get a pronunciation button, and what is said for each.
 * The course writes French in *italics*. Some italics are not French to say aloud: Vietnamese
 * comparisons, English titles, single letters and spelling fragments such as *-ez* or *eu*,
 * where a word recording would teach the wrong sound. Those get no button.
 *
 * Audio comes in three tiers, best first:
 * 1. A human recording from Lingua Libre (speakers living in France), served from
 *    public/audio/fr once `scripts/french-audio.ts` has copied it, and from Wikimedia Commons
 *    until then.
 * 2. A generated voice for course phrases with no recording, made by /api/french/say on first
 *    play and kept by the CDN.
 * 3. The browser's own French voice, for italics outside the course (the coach's replies) and
 *    whenever a file fails to load.
 */
import manifest from './pronunciations.json';

/**
 * For a human recording, "<speaker>/<Commons path>", for example
 * "Sartus85/3/34/LL-Q150_(fra)-Sartus85-tu.wav", with a leading "*" once the file is copied
 * into public/audio/fr. For a generated phrase, "".
 */
export const pronunciations: Record<string, string> = manifest;

export type Pronunciation = { src: string; speaker?: string; page?: string };

/** Where to play an item from, or undefined when it has no file (the browser voice says it). */
export function pronunciation(key: string): Pronunciation | undefined {
  const entry = pronunciations[key];
  if (entry === undefined) return undefined;
  if (entry === '') return { src: `/api/french/say?k=${encodeURIComponent(key)}` };
  const local = entry.startsWith('*');
  const [speaker, ...rest] = entry.replace(/^\*/, '').split('/');
  const path = rest.join('/');
  const name = rest[rest.length - 1];
  return {
    src: local ? audioPath(key) : `https://upload.wikimedia.org/wikipedia/commons/transcoded/${path}/${name}.mp3`,
    speaker, page: `https://commons.wikimedia.org/wiki/File:${name}`,
  };
}

/** Vietnamese letters that French never uses. */
const VIETNAMESE = /[ăắằẳẵặđơớờởỡợưứừửữựạảãấầẩẫậẹẻẽếềểễệỉĩịọỏõốồổỗộụủũỳỵỷỹýìíòóúá]/;

/** Italics that look like French letters but are not French words to say: sounds, Vietnamese, English, names. */
const NOT_SAID = new Set([
  // Spelling units, where a word recording would give the wrong sound.
  'ai', 'eu', '-euse', 'euse', 'œu', 'oi', 'in', 'ain', 'ein', 'nn', 'll', 'gh', 'qu', 'em', 'ei', 'ill',
  'an, am, en, em', 'on, om', 'in, im, ain, ein, un, um, yn, ym', 'an, on, in', 't, r, e accent grave, s',
  // Vietnamese written without tone marks.
  'thu', 'anh', 'cô', 'bé', 'ga', 'con', 'fai', 'chị', 'trần minh', 'bông', 'gà', 'mà', 'không', 'con mèo', 'tôi làm',
  'cà phê', 'buýt', 'uy', 'các', 'đẹp', 'ô tô', 'phô mai',
  // English and names.
  'he', 'she', 'it', 'the', 'eat', 'security', 'optimize', 'functionality', 'cooking', 'capgemini', 'careful',
  'some', 'they', 'house', "inside hélène's new apartment", 'passé composé vs imparfait', 'food shopping', 'conversation partner', 'daily standup update',
  'nm', 'nf', 'standup role-play', 'job interview for a french-speaking track', 'delf b1 speaking simulation',
  'delf b1 speaking, part 2: interaction',
]);

/** English titles of linked videos and lessons, which the course also sets in italics. */
const ENGLISH = /\b(the|your|you|yourself|to|at|and|of|for|about|how|what|where|with|my|someone|it|from|in)\b/i;

/** What to say for an italic run, or null when it gets no button. */
export function speakable(raw: string): string | null {
  let text = raw.replace(/\s+/g, ' ').trim();
  if (!text || VIETNAMESE.test(text.toLowerCase())) return null;
  if (/^[-‑]|[-‑]$|'$|’$|___/.test(text) || ENGLISH.test(text) || /^[A-Z][a-z]+ing\b/.test(text)) return null;
  // One "(e)" or "(s)" marks the feminine or plural spelling and changes nothing in speech.
  const groups = text.match(/\([^)]*\)/g) ?? [];
  if (groups.length > 1 || (groups.length === 1 && !/[aeiouéè]\((e|s|es)\)/.test(text))) return null;
  text = text.replace(/\((e|s|es)\)/g, '');
  // Stress written in capitals (bonJOUR, informaTIQUE) is said as the plain word; MEP and API stay letters.
  text = text.replace(/[A-Za-zÀ-ÿœ]+/g, word => /[a-zà-ÿœ][A-ZÀ-Þ]/.test(word) ? word[0] + word.slice(1).toLowerCase() : word);
  text = text.replace(/[↗↘]/g, '').replace(/\.{3}$/, '').replace(/‿/g, ' ').replace(/’/g, "'").replace(/\s*…\s*/g, ' ').replace(/ \/ /g, ', ');
  text = text.replace(/\s+/g, ' ').replace(/[\s,;:]+$/, '').trim();
  const letters = text.replace(/[^a-zàâæçéèêëîïôœùûüÿ]/gi, '');
  if (letters.length < 2 || NOT_SAID.has(text.toLowerCase()) || /^role-play:/iu.test(text)) return null;
  return text;
}

/** The manifest key and audio file name share this form, so "Tu" and "tu" use one file. */
export const pronounceKey = (spoken: string) => spoken.toLowerCase().replace(/[?!.]+$/, '').trim();

/** Short stable id for a key (FNV-1a), used as the audio file name. */
export function audioId(key: string): string {
  let hash = 0x811c9dc5;
  for (const char of key) {
    hash ^= char.codePointAt(0)!;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36).padStart(7, '0');
}

export const audioPath = (key: string) => `/audio/fr/${audioId(key)}.mp3`;

/** Every italic run in a block of markdown. Bold (**) is not italic. */
export function italicRuns(markdown: string): string[] {
  const runs: string[] = [];
  for (const match of markdown.matchAll(/(^|[^*\w])\*(?!\*)([^*\n]+?)\*(?![*\w])/g)) runs.push(match[2].trim());
  return runs;
}
