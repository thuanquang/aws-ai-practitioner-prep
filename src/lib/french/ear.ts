import manifest from './ear-recordings.json';
import { audioId } from './pronounce';

/**
 * The ear test: hear one word, pick which word it was. The pairs are the ones a Vietnamese and
 * English ear tends to merge. Every word has several speakers who live in France (Lingua Libre,
 * CC BY-SA 4.0), because hearing many voices is what makes the contrast carry over to new people.
 */
export type EarSet = { id: string; title: string; level: string; why: string; groups: string[][] };

export const earSets: EarSet[] = [
  { id: 'u-ou', title: 'u or ou', level: 'Start here',
    why: 'English and Vietnamese both lack the French u. Listen for a bright sound close to "ee" (*tu*) against a dark one from deeper in the mouth (*tout*).',
    groups: [['tu', 'tout'], ['vu', 'vous'], ['rue', 'roue'], ['su', 'sous'], ['pur', 'pour'], ['lu', 'loup']] },
  { id: 'u-i', title: 'u or i', level: 'Start here',
    why: 'The French u is one sound, not the two sounds of "uy" in Vietnamese. Both words here start with the same tongue position; only the rounded lips change the sound.',
    groups: [['vue', 'vie'], ['lu', 'lit'], ['rue', 'riz'], ['nu', 'nid']] },
  { id: 'nasals', title: 'an, on or in', level: 'After the nasal vowels lesson',
    why: 'No word here ends in an n sound. The vowel alone tells you which one it is: open jaw (*vent*), tight round lips (*vont*), spread lips (*vin*).',
    groups: [['vent', 'vont', 'vin'], ['lent', 'long', 'lin'], ['banc', 'bon', 'bain']] },
  { id: 'n-back', title: 'Nasal vowel or a real n', level: 'After the nasal vowels lesson',
    why: 'This one sound often tells masculine from feminine. If you hear a clear n at the end, it is the feminine form.',
    groups: [['bon', 'bonne'], ['un', 'une'], ['italien', 'italienne'], ['américain', 'américaine']] },
  { id: 'last-consonant', title: 'Is the last consonant there?', level: 'With the word endings lesson',
    why: 'French lets go of a final consonant with a small puff of air. Vietnamese holds it back, so this is easy to miss when you listen and easy to drop when you speak.',
    groups: [['port', 'porte'], ['car', 'carte'], ['vert', 'verte'], ['gros', 'grosse'], ['chat', 'chatte'], ['doux', 'douce'], ['blanc', 'blanche']] },
];
export const earWords = [...new Set(earSets.flatMap(set => set.groups.flat()))];

/** "<speaker>/<Commons path>" per recording, with a leading "*" once the file is in public/audio/fr-ear. */
export const earRecordings: Record<string, string[]> = manifest;

export type EarClip = { word: string; src: string; speaker: string };

/** File name for a copied recording: a short hash of its Commons path. */
export const earFile = (entry: string) => `${audioId(entry.replace(/^\*/, ''))}.mp3`;

export function earClip(word: string, entry: string): EarClip {
  const [speaker, ...rest] = entry.replace(/^\*/, '').split('/');
  const path = rest.join('/');
  return {
    word, speaker: decodeURIComponent(speaker).replace(/_/g, ' '),
    src: entry.startsWith('*') ? `/audio/fr-ear/${earFile(entry)}`
      : `https://upload.wikimedia.org/wikipedia/commons/transcoded/${path}/${rest[rest.length - 1]}.mp3`,
  };
}

export type EarQuestion = { options: string[]; clip: EarClip };
export const EAR_QUESTIONS = 12;
export const EAR_PASS = 10;

/** Twelve questions from one set. Every group comes up, and the same clip never plays twice in a row. */
export function earQuiz(set: EarSet, random: () => number = Math.random): EarQuestion[] {
  const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)];
  const questions: EarQuestion[] = [];
  let order: string[][] = [];
  while (questions.length < EAR_QUESTIONS) {
    if (!order.length) order = [...set.groups].map(group => ({ group, key: random() })).sort((a, b) => a.key - b.key).map(item => item.group);
    const options = order.pop()!;
    const word = pick(options);
    const last = questions.at(-1)?.clip.src;
    const clips = earRecordings[word].map(entry => earClip(word, entry)).filter(clip => clip.src !== last);
    questions.push({ options, clip: pick(clips) });
  }
  return questions;
}
