import type { FrenchTask, PhaseId, PlanUnit } from './types';
import { earSets } from './ear';
import { answersForWeek } from './answers';

/**
 * The catch-up day after every seven study days: 45 light minutes. It gives missed work a place to go,
 * and brings back old lesson checks, which otherwise would be answered once and never again.
 */

/** Lesson checks to redo on each catch-up day. Every lesson comes back after about 1 week, then at growing gaps. */
const checks: [string, string][] = [
  ['French vowels', 'Numbers 0–69'], ['Nasal vowels', 'The French r and silent letters'], ['Rhythm, linking and melody', 'Every noun has a gender'],
  ['Verbs as a system', 'Words you already know'], ['Saying no and asking questions', 'Word endings'], ['Introduce yourself at work', 'From 70 up'],
  ['The passé composé', 'Verbs as a system'], ['Word endings', 'Every noun has a gender'], ['The passé composé', 'Rhythm, linking and melody'],
  ['Saying no and asking questions', 'Nasal vowels'], ['From 70 up', 'Words you already know'], ['Introduce yourself at work', 'Word endings'],
];
const earOrder = ['u-ou', 'nasals', 'u-i', 'n-back', 'last-consonant'];

export function catchUpUnit(n: number, phase: PhaseId): PlanUnit {
  const id = `c${String(n).padStart(2, '0')}`;
  const [first, second] = checks[(n - 1) % checks.length];
  const ear = earSets.find(set => set.id === earOrder[(n - 1) % earOrder.length])!;
  const answers = answersForWeek(n);
  const record = n % 4 === 0;
  // The dictation needs videos with French subtitles and some grammar, so it starts after A1.
  const dictation = phase !== 'trial' && phase !== 'a1' && n % 2 === 0;
  const tasks: FrenchTask[] = [
    { id: `${id}-anki`, kind: 'anki', minutes: 15, title: 'Anki: reviews only, no new cards', resource: 'anki',
      detail: 'Skipping new cards one day in eight is what keeps the daily reviews near 20 minutes.',
      scope: 'All due reviews. Then delete or rewrite any card you have failed five times or more.',
      skip: 'New cards, even if there is time.', doneWhen: 'Nothing is due.' },
    { id: `${id}-checks`, kind: 'review', minutes: 10, title: `Redo the checks: ${first}, then ${second}`,
      detail: 'Both lessons are under **In-app lessons**. Recalling something after a gap is what makes it stay.', section: 'lessons',
      scope: 'The three checks at the end of each lesson. Answer aloud before you open the answer. For a wrong one, reread only the section it comes from.',
      skip: 'Rereading a whole lesson.', doneWhen: 'Six checks answered aloud, and the ones you missed reread.' },
    { id: `${id}-speak`, kind: 'speak', minutes: 15,
      title: record ? 'Monthly recording: your introduction, one minute' : answers.length ? `Say from memory: ${answers.map(answer => `« ${answer.question} »`).join(' and ')}` : 'Say five sentences about yourself from memory',
      section: answers.length ? 'answers' : undefined,
      detail: record ? 'This is how you hear your own progress. Keep all the recordings in one folder with the date in the name.'
        : 'No notes. A gap in memory here is useful: it shows which sentence to practice.',
      scope: record ? 'Record your introduction once, without reading. Then play last month\'s recording, if you have one, and write down one thing that got better and one to fix.'
        : answers.length ? 'Each answer three times, a little faster each time. Then look at the model and say the sentences you lost.'
          : 'Name, nationality, city, work and one person in your family. Say it three times, a little faster each time.',
      skip: record ? 'Recording it again until it is perfect: one take.' : 'Reading the answer aloud first.',
      doneWhen: record ? 'One dated recording saved, with one better thing and one thing to fix written down.' : 'Three rounds said without notes.' },
    dictation
      ? { id: `${id}-ear`, kind: 'listen', minutes: 5, title: 'Short dictation: two sentences', resource: 'easy-french',
        detail: 'Writing what you hear shows exactly which small words you miss.',
        scope: 'From one Easy French video you watched this week, pick two sentences. Cover the subtitles, play each up to three times, write it, then uncover and check.',
        skip: 'A third sentence.', doneWhen: 'Two sentences checked, and the words you missed said aloud.' }
      : { id: `${id}-ear`, kind: 'review', minutes: 5, title: `Ear test: ${ear.title}`, section: 'ear',
        detail: 'Real voices from France, a different one each time.',
        scope: 'Two rounds of 12 questions. Say each word after you hear it.', skip: 'The other sets.',
        doneWhen: 'Two rounds finished and your better score written down. 10 of 12 is a pass.' },
  ];
  return { id, kind: 'catchup', phase, startDay: n * 7, length: 1, tasks,
    focus: 'Behind this week? Finish that first, and tick this day as it is. Nothing to catch up? Do these 45 light minutes. Tired? Rest, and tick it anyway.' };
}
