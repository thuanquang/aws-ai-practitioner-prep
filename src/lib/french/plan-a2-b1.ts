import type { FrenchTask, PhaseId, PlanUnit, TaskKind } from './types';
import type { ConceptId } from './syllabus';
import { answersForWeek } from './answers';
import { LIVE_HOW } from './coach';

/**
 * Weeks 9–26 (study days 57–182): A2, then B1, at 2 hours a study day. Written week by week;
 * each week is 840 minutes. Links were opened on 2026-12-02 and measured on 2026-12-03.
 * Like the daily plan, every task states its scope, what to skip, and a done-when check.
 */

const TV5 = 'https://apprendre.tv5monde.com/fr/exercices';
const FI = 'https://www.laits.utexas.edu/fi';
const TEX = 'https://utexas.pressbooks.pub/texfrenchgrammar/chapter';
const LAW = 'https://www.lawlessfrench.com/learn-french/checklist';
const YT = 'https://www.youtube.com/playlist?list=';
const FEI = 'https://www.france-education-international.fr';

type Extra = Omit<Partial<FrenchTask>, 'id' | 'kind' | 'minutes' | 'title' | 'doneWhen'>;
const task = (id: string, kind: TaskKind, minutes: number, title: string, doneWhen: string, extra: Extra = {}): FrenchTask =>
  ({ id, kind, minutes, title, doneWhen, ...extra });
const link = (label: string, url: string) => `[${label}](${url})`;
const tex = (label: string, slug: string) => link(label, `${TEX}/${slug}/`);
const list = (items: string[]) => items.map(item => `- ${item}`).join('\n');

// ─── Français Interactif chapters 6–13: the A2 spine ─────────────────────────────────────────────────
// Each chapter page has vocabulary lists with audio, an introduction video, one to six
// "vocabulaire en contexte" clips (counted per chapter below), interview videos by four speakers,
// grammar points in Tex's French Grammar, and a Testez-vous self-test.
type Chapter = {
  n: number; title: string; english: string; grammar: [string, string][]; theme: ConceptId; teaches: ConceptId[]; uses: ConceptId[];
  /** How many "vocabulaire en contexte" clips the chapter page has (not counted for chapter 13, which skips them). */
  clips?: number;
  /** Which interviews to pick when some use a tense the week's grammar task has not taught yet. */
  interviews?: string;
  /** Extra lines for the grammar task: pages with no exercises, and self-test sections not taught yet. */
  grammarNotes?: string[];
};
const chapters: Chapter[] = [
  { n: 6, title: 'La ville', english: 'the city', theme: 'city', grammar: [['-re verbs', 'vre1'], ['à and de with the article', 'pre2'], ['ce, cette, ces', 'det7'], ['passé composé with avoir', 'tap2'], ['passé composé with être', 'tap3']],
    teaches: ['re-verbs', 'a-preposition', 'demonstratives', 'passe-compose', 'passe-compose-etre'], uses: ['passe-compose', 'demonstratives'], clips: 3,
    interviews: 'The "le week-end dernier" interviews use the passé composé with être, which this week\'s grammar task teaches: listen to those for the gist only.' },
  { n: 7, title: 'Les fêtes', english: 'celebrations', theme: 'celebrations', grammar: [['ouvrir-type verbs', 'vir2'], ['direct object pronouns', 'pro5'], ['indirect object pronouns', 'pro8'], ['imparfait: forms', 'tap5'], ['imparfait: states and habits', 'tap6']],
    teaches: ['irregular-verbs-a2', 'object-pronouns', 'imparfait'], uses: ['passe-compose'], clips: 3,
    interviews: 'Pick the four interviews on *les fêtes*. The ones on "à 15 ans" and "quand vous étiez petit" are almost all imparfait, which this week\'s grammar task teaches: come back to them after it.',
    grammarNotes: ['In the self-test, skip "imparfait: idiomatic uses": it is not one of this week\'s points.'] },
  { n: 8, title: 'La maison', english: 'home', theme: 'home', grammar: [['passé composé of pronominal verbs', 'tap4'], ['the pronoun y', 'pro6'], ['the pronoun en', 'pro7'], ['the imperative', 'tai1'], ['venir', 'virr8']],
    teaches: ['pronominal-verbs', 'y-en', 'imperative', 'venir'], uses: ['passe-compose-etre', 'pronominal-verbs', 'partitive'], clips: 6 },
  { n: 9, title: 'Médias', english: 'media', theme: 'media', grammar: [['qui and que', 'pror1'], ['ne … jamais, rien, personne', 'neg3'], ['dire, lire, écrire', 'virr11'], ['vouloir, pouvoir, devoir', 'vm1'], ['passé composé vs imparfait in a story', 'tap8']],
    teaches: ['relative-pronouns', 'negation', 'irregular-verbs-a2', 'modals', 'pc-vs-imparfait'], uses: ['passe-compose', 'imparfait'], clips: 2,
    grammarNotes: ['The story page (*passé composé vs imparfait*) has no exercises of its own: its practice is the "narration" section of the self-test.', 'In the self-test, skip "one-word negatives": it is not one of this week\'s points.'] },
  { n: 10, title: 'Mode, forme et santé', english: 'clothes, fitness and health', theme: 'body-health', grammar: [['mettre', 'vre3'], ['interrogative pronouns', 'int5'], ['il faut, il est important de', 'vim1'], ['moi, toi, lui (stressed pronouns)', 'pro4']],
    teaches: ['irregular-verbs-a2', 'questions-basic', 'il-faut', 'stressed-pronouns'], uses: ['il-faut', 'stressed-pronouns'], clips: 1 },
  { n: 11, title: 'Les études', english: 'studies', theme: 'studies', grammar: [['savoir vs connaître', 'virr10'], ['suivre, vivre', 'vre4'], ['il y a meaning "ago"', 'adv5'], ['the subjunctive: regular forms', 'tas1'], ['the subjunctive: irregular forms', 'tas2'], ['the subjunctive after il faut que', 'tas3a']],
    teaches: ['savoir-connaitre', 'irregular-verbs-a2', 'il-y-a', 'subjunctive'], uses: ['il-faut', 'passe-compose'], clips: 2 },
  { n: 12, title: 'La vie professionnelle', english: 'working life', theme: 'work-life', grammar: [['the subjunctive of doubt', 'tas3b'], ['depuis, pendant, pour', 'prep1'], ['adverbs', 'adv2'], ['bon/meilleur, bien/mieux', 'adj8'], ['the simple future', 'taf2'], ['irregular futures', 'taf3']],
    teaches: ['subjunctive-triggers', 'depuis-pendant', 'comparatives', 'futur-simple'], uses: ['subjunctive'], clips: 1,
    grammarNotes: ['In the self-test, skip "comparative of adverbs": it is not one of this week\'s points.'] },
  { n: 13, title: 'L\'amour et l\'argent', english: 'love and money', theme: 'money', grammar: [['the future: when to use it', 'taf4'], ['the subjunctive of will and emotion', 'tas4'], ['the conditional', 'tac1'], ['si clauses', 'tac3']],
    teaches: ['futur-simple', 'subjunctive-triggers', 'conditional', 'si-clauses'], uses: ['futur-simple', 'subjunctive'] },
];
const chapterUrl = (n: number) => `${FI}/toc/${String(n).padStart(2, '0')}/`;

function chapterTasks(week: string, chapter: Chapter, minutes: [number, number] | number): FrenchTask[] {
  const { n, title, english, grammar, theme, teaches, uses, clips, interviews, grammarNotes = [] } = chapter;
  const clipLine = !clips ? 'The introduction video.'
    : clips > 3 ? `The introduction video and any three of the ${clips} *vocabulaire en contexte* clips.`
      : `The introduction video and the ${clips === 1 ? 'one *vocabulaire en contexte* clip' : `${clips} *vocabulaire en contexte* clips`}.`;
  const url = chapterUrl(n);
  const grammarLinks = grammar.map(([label, slug]) => tex(label, slug));
  const selfTest = link(`Testez-vous, chapter ${n}`, `${FI}/tv/${String(n).padStart(2, '0')}/`);
  if (typeof minutes === 'number') return [task(`${week}-course`, 'course', minutes, `Français Interactif, chapter ${n}: *${title}* (${english}), a lighter pass`,
    `Every grammar point read with its first exercise done, ${grammar.length} sentences of your own (one per point), and the self-test taken.`, {
      resource: 'francais-interactif', url,
      detail: 'Mock week, so this chapter gets a lighter pass: enough to meet each point once before B1 takes them further.',
      scope: list([
        'The vocabulary lists: play the audio once and add the 5 most useful words to Anki.',
        'Any two interview videos.',
        `Each grammar point, the explanation and its first exercise only: ${grammarLinks.join(' · ')}.`,
        `${selfTest}, once.`,
      ]),
      skip: 'The other interviews, the *vocabulaire en contexte* clips, and the later exercises on each grammar page: B1 weeks 20–22 come back to these points.',
      teaches: [theme, ...teaches], uses,
    })];
  return [
    task(`${week}-course-1`, 'course', minutes[0], `Français Interactif, chapter ${n}: *${title}* (${english}), vocabulary and videos`,
      '8 words in Anki with their article, and one sentence from each interview repeated aloud in your own version.', {
        resource: 'francais-interactif', url,
        detail: 'Pause after each interview answer and repeat one sentence.',
        scope: list([
          'Every vocabulary list on the chapter page, with its audio, said aloud once.',
          clipLine,
          `Four interviews, one per speaker, with the transcript on the second listen.${interviews ? ` ${interviews}` : ''}`,
          'The 8 words you would actually use, into Anki over the week, nouns with their article. Say the others aloud; the frequency deck brings the common ones back.',
        ]),
        skip: 'The other interviews, the phonetics page (Lawless covers sounds), and cards for more than 8 words.',
        teaches: [theme],
      }),
    task(`${week}-course-2`, 'course', minutes[1], `Français Interactif, chapter ${n}: grammar and self-test`,
      'Every grammar point\'s exercises done, the self-test taken, and your two weakest points written down for the coach.', {
        resource: 'francais-interactif', url,
        detail: 'Ask the coach about the two points you got wrong most.',
        scope: list([
          ...grammarLinks.map(item => `${item}: the explanation, the dialogue and its self-check exercises.`),
          `${selfTest}: once, without notes.`,
          ...grammarNotes,
        ]),
        skip: 'The cross-links to other chapters of Tex\'s French Grammar.',
        teaches, uses,
      }),
  ];
}

// ─── Lawless French for Beginners, units 16–30 ───────────────────────────────────────────────────────
// Français Interactif teaches most of the same grammar, so each week takes only what it leaves out, plus
// the one point worth hearing twice. The rest of each unit is optional; the hour saved goes to speaking.
type LawlessWeek = { units: number[]; label: string; parts: string[]; teaches: ConceptId[]; uses?: ConceptId[]; skip?: string };
const lawlessWeeks: Record<number, LawlessWeek> = {
  9: { units: [16, 17], label: 'office words, devoir, and savoir or connaître', teaches: ['studies', 'office', 'modals', 'questions-basic', 'savoir-connaitre'], uses: ['est-ce-que'],
    parts: ['Unit 16: the school and office words, and devoir.', 'Unit 17: question words, and savoir vs connaître.'] },
  10: { units: [18, 19], label: 'directions, prepositions, and dormir, partir, sortir', teaches: ['neighborhood', 'prepositions-place', 'irregular-verbs-a2'],
    parts: ['Unit 18: directions.', 'Unit 19: prepositions, and the verbs like dormir, partir and sortir.'] },
  11: { units: [19, 21], label: 'personality, ordinal numbers, and et, mais, ou', teaches: ['feelings', 'numbers-70-up', 'connectors'],
    parts: ['Unit 19: personality words.', 'Unit 21: ordinal numbers, and the conjunctions et, mais, ou.'] },
  12: { units: [22, 24], label: 'passé composé or imparfait, and shopping', teaches: ['pc-vs-imparfait', 'city'], uses: ['passe-compose', 'imparfait'],
    parts: ['Unit 22: passé composé or imparfait. This is the point to do slowly.', 'Unit 24: shopping and shops.'] },
  13: { units: [26, 27], label: 'at the restaurant, and joining sentences', teaches: ['cafe', 'connectors'],
    parts: ['Unit 26: at the restaurant.', 'Unit 27: subordinating conjunctions.'], skip: 'The conjunctions that take the subjunctive: they come in week 15.' },
  14: { units: [28], label: 'languages, à or de before a verb, and the e that disappears', teaches: ['a-preposition', 'aimer-infinitive'],
    parts: ['Unit 28: languages, à or de before an infinitive, and the unstable e.'] },
  15: { units: [29], label: 'on the phone', teaches: ['phone-numbers'],
    parts: ['Unit 29: the phone vocabulary and phrases. Then say a full phone call aloud, both sides: answer, ask who is calling, take a message.'] },
};
function lawlessTask(week: string, n: number, minutes: number): FrenchTask {
  const id = `${week}-lawless-1`;
  const info = lawlessWeeks[n];
  if (!info) return task(id, 'course', minutes, 'Lawless French: redo the two grammar lessons from units 16–30 you found hardest', 'Two grammar lessons redone, with five sentences about your own week said aloud for each.', {
    resource: 'lawless-beginners', url: `${LAW}/unit-22/`,
    detail: 'Unit 22, passé composé or imparfait, is the usual one. Use your "took longer" and "lost me" marks to pick the other.',
    scope: 'Two grammar lessons. Five sentences of your own for each, aloud first, then written.',
    skip: 'The vocabulary and sound lessons, and every unit that felt fine.',
  });
  return task(id, 'course', minutes, `Lawless French: ${info.label}`, 'The listed lessons read with their audio, and three sentences of your own said aloud for each grammar point.', {
    resource: 'lawless-beginners', url: `${LAW}/unit-${info.units[0]}/`,
    detail: `Open ${info.units.map(unit => link(`unit ${unit}`, `${LAW}/unit-${unit}/`)).join(' and ')} and take only these lessons. Français Interactif teaches the rest of the grammar, and once is enough.`,
    scope: list([...info.parts, 'Three sentences of your own for each grammar point, aloud first.', 'Up to three words into Anki.']),
    skip: [info.skip, 'Every other lesson in these units, the quizzes (paid after ten a month), and the "related lessons" links.'].filter(Boolean).join(' '),
    teaches: info.teaches, uses: info.uses,
  });
}

// ─── Reading: one short text a week ──────────────────────────────────────────────────────────────────
// Lingua.com's free texts, opened and counted on 22 December 2026: each has five questions under it.
const readings: Record<number, [slug: string, title: string, words: number]> = {
  9: ['vie', 'C\'est ma vie', 170], 10: ['marche', 'Le marché', 154], 11: ['routine-quotidienne', 'La routine quotidienne', 273], 12: ['nouvelle-maison', 'Ma nouvelle maison', 169],
  13: ['conservation-telephonique', 'Une conversation téléphonique', 355], 14: ['vetements', 'Les vêtements', 194], 15: ['lettre', 'Lettre à ma meilleure amie', 271], 16: ['restaurant', 'Dans le restaurant', 340],
  18: ['les-metiers', 'Les métiers', 213], 19: ['paques-en-france', 'Pâques en France', 242], 21: ['projets-pour-les-vacances', 'Projets pour les vacances', 305],
  22: ['centre-commercial', 'Le centre commercial', 144], 23: ['meteo', 'La météo', 190], 25: ['marseille', 'Visiter Marseille en un jour', 234],
};
const readTask = (week: string, n: number, minutes: number): FrenchTask => {
  const [slug, title, words] = readings[n];
  return task(`${week}-read`, 'read', minutes, `Read one short text: « ${title} » (${words} words)`, 'The five questions answered, and the text summed up aloud in three sentences without looking.', {
    resource: 'lingua-reading', url: `https://lingua.com/french/reading/${slug}/`,
    detail: `Free, with no account. Reading is a quarter of the ${n < 18 ? 'DELF A2' : 'DELF B1'}, and it shows you words you know in new sentences.`,
    scope: list([
      'Read it once without stopping, and guess the words you do not know.',
      'Answer the five questions under the text, then reread the lines you got wrong.',
      'Read one paragraph aloud, then sum up the text aloud in three sentences without looking.',
    ]),
    skip: 'Looking up more than five words, and the audio (it needs the paid plan).',
  });
};

// ─── Listening ───────────────────────────────────────────────────────────────────────────────────────
const easyA2B1 = 'PLnazreCxpqRmpb4lGvzvCGXIXZkL3Nc27';
const easyB1 = 'PLnazreCxpqRkOoB4MhjCtN0R_6IhLgQfp';
const fciA2 = 'PLXweyiR2fMMdOhjVUW5416qBAtB_YZag5';
const jff = 'https://francaisfacile.rfi.fr/fr/podcasts/journal-en-fran%C3%A7ais-facile/';
const javaFr = 'https://fr.linkedin.com/learning/l-essentiel-de-java-10437557';
const cloudFr = 'https://fr.linkedin.com/learning/decouvrir-le-cloud-computing-les-concepts-cles-18811732';

/**
 * Playlist positions to pass over in the A2–B1 playlist: 10 is day 37's café video, 21 is a 34-second
 * Short repeating 20, and 26 and 27 are also B1 playlist videos 3 and 5 (weeks 18 and 20).
 */
const easyRepeats = new Set([10, 21, 26, 27]);
const easyNext = { a2: 1, b1: 1, a2Weeks: 0 };
/** One feature of everyday speech to notice each week, so real conversation stops sounding like another language. */
const casual = [
  'the missing « ne »: « je sais pas » for « je ne sais pas »', '« t\'as » and « t\'es » for « tu as » and « tu es »', '« y a » for « il y a »',
  '« on » where the textbook says « nous »', '« chais pas » for « je ne sais pas »', '« chuis » for « je suis »',
  '« ouais », « ben » and « bah » at the start of an answer', '« du coup » and « en fait », which people use to connect everything', '« quoi » or « hein » at the end of a sentence',
];
const casualNext = { n: 0 };
function easyTask(week: string, slot: number, minutes: number, b1: boolean): FrenchTask {
  const key = b1 ? 'b1' : 'a2';
  const picks: number[] = [];
  while (picks.length < 3) {
    const n = easyNext[key]++;
    if (b1 || !easyRepeats.has(n)) picks.push(n);
  }
  // The A2–B1 playlist mixes slowed "Super Easy French" episodes with street interviews at natural
  // speed (about 170 words a minute), so its first four weeks keep the English line on the first pass.
  const early = !b1 && ++easyNext.a2Weeks <= 4;
  const size = b1 ? '120' : '62';
  const heard = casual[casualNext.n++ % casual.length];
  return task(`${week}-listen-${slot}`, 'listen', minutes, `Easy French, ${b1 ? 'B1' : 'A2–B1'} playlist: videos ${picks.join(', ')}`, 'Three videos watched, the shorter ones twice, two real phrases in Anki, and this week\'s spoken form heard at least once.', {
    resource: 'easy-french', url: `${YT}${b1 ? easyB1 : easyA2B1}`,
    detail: `${b1 ? 'Street interviews at natural speed.' : 'Some are slowed-down dialogues, some street interviews at natural speed: in a street interview, catch the question (it repeats) and two or three answers.'} The French and English subtitles are burned into the picture, so on the second pass cover the English line. Everyday French shortens a lot. **Listen for** ${heard}. Recognize it; in an interview, keep the full form.`,
    scope: `Videos ${picks.join(', ')} of the playlist (it has ${size}), skipping any position not listed here: each once with ${early ? 'both subtitle lines, then again with the English line covered' : 'both subtitle lines covered, then again with only the English line covered'}, pausing to repeat answers you like. A video over 15 minutes gets one pass only.`,
    skip: `${b1 ? '' : 'The positions this list skips (repeats of other weeks\' videos and a Short), and '}the next videos: they are next week's.`,
  });
}
const fciNext = { n: 1 };
function fciTask(week: string, slot: number, minutes: number): FrenchTask {
  const from = fciNext.n;
  fciNext.n += 4;
  return task(`${week}-listen-${slot}`, 'listen', minutes, `French Comprehensible Input, A2 playlist: videos ${from}–${from + 3}`, 'Four videos watched, and four sentences you could say about yourself written down.', {
    resource: 'fci', url: `${YT}${fciA2}`,
    detail: 'Weeks 9–13 take videos 1–20 in order. They run 8 to 16 minutes and get longer and faster toward the end, so the later weeks give the long ones a single pass.',
    scope: `Videos ${from} to ${from + 3}: each without subtitles, then with French subtitles. A video over 11 minutes gets the second pass for its first half only. From each, one sentence you could reuse about yourself, said aloud in your own version.`,
    skip: 'Videos outside this week\'s four.',
  });
}
/**
 * RFI's news is real international news (shipwrecks, elections) with the passive and reported speech,
 * so the first two weeks take only the headlines and one story a day, transcript first. Each episode is
 * ten minutes, so later weeks hear five in full once and read along with only part of each.
 */
const jffWeeks = { n: 0 };
const jffTask = (week: string, slot: number, minutes: number): FrenchTask => {
  const start = ++jffWeeks.n <= 2;
  return task(`${week}-listen-${slot}`, 'listen', minutes, start ? 'RFI *Journal en français facile*: the headlines and one story, five days' : 'RFI *Journal en français facile*: five episodes, one a day',
    start ? 'Five days of headlines and one story each, and one story retold aloud in four sentences.' : 'Five episodes heard, and one story retold aloud in four or five sentences.', {
      resource: 'rfi-jff', url: jff,
      detail: start
        ? 'Real world news, slowed and simplified but well above A2 in places. The transcript on each episode page is what makes it work this early: read first, then listen.'
        : 'Ten minutes of world news in simple French, with a transcript on each episode page. Listening you then say is listening you keep.',
      scope: start
        ? 'Each weekday, the newest episode: the headlines (the first minute or so) and one story you choose, first reading along with the transcript, then once without it. On the last day, retell one story aloud.'
        : 'The five most recent weekday episodes: each once in full without the transcript (note the topics), then read along with the transcript for the headlines and the first story only (about 4 minutes). On the last day, retell one story aloud.',
      skip: start
        ? 'The other stories in each episode, and looking up every unknown word: only the ones that come back on two or more days.'
        : 'Reading along with the whole episode, and looking up every unknown word: only the ones that come back in two or more episodes.',
    });
};
const linkedinTask = (week: string, slot: number, minutes: number, course: 'java' | 'agile' | 'cloud'): FrenchTask => {
  const name = { java: '*L\'essentiel de Java*', agile: 'the *Maîtriser les méthodes agiles* path', cloud: '*Découvrir le cloud computing : Les concepts clés*' }[course];
  return task(`${week}-listen-${slot}`, 'listen', minutes, `LinkedIn Learning in French: ${name}`, 'One section watched with the transcript, three work words in Anki, and one idea explained aloud.', {
    resource: 'linkedin-fr', url: course === 'java' ? javaFr : course === 'cloud' ? cloudFr : undefined,
    detail: `${course === 'agile' ? 'Search LinkedIn Learning for the title with the content language set to French. ' : ''}Sign in first: the lessons and the French transcript need your LinkedIn Learning account. Pick sections on things you already know, so the French is the only new part.${course === 'java' ? ' If Chi told you French-speaking hires work with another stack, search for a beginner course on that one in French and use it instead.' : ''}`,
    scope: `One section of ${minutes >= 70 ? 30 : 20} minutes or less, with the French transcript open. Three work words into Anki. Then explain one idea from it aloud, as if to a new colleague. If time is left, watch the section again without the transcript.`,
    skip: 'The quizzes, the exercise files, and a second section.',
    teaches: ['tech-work'],
  });
};

// ─── Speaking and writing ────────────────────────────────────────────────────────────────────────────
const exchange = (week: string, minutes: number, topic: string, uses: ConceptId[] = []): FrenchTask =>
  task(`${week}-speak-1`, 'speak', minutes, `Talk with an exchange partner: ${topic}`, 'The exchange done, and one sentence your partner corrected written down.', {
    resource: 'tandem',
    detail: 'Offer English or Vietnamese practice in return, after the French half.',
    scope: `One call of 40 minutes or less, or about 10 voice messages. Prepare three questions and one short story about ${topic}. Ask your partner to correct one sentence you said.`,
    skip: 'Switching to English to fill a silence: say it more simply in French.',
    uses,
  });
const spokenDone = 'The session done aloud, its three main corrections said aloud three times each, and two useful phrases in Anki.';
/** A role-play spoken with Gemini Live; the typed version in the coach stays available as a fallback. */
const rolePlay = (week: string, minutes: number, scenario: string, uses: ConceptId[], extra = '', teaches?: ConceptId[]): FrenchTask =>
  task(`${week}-speak-2`, 'speak', minutes, `Talk with Gemini: *${scenario === 'Daily standup update' ? 'Standup role-play' : `Role-play: ${scenario}`}*`, spokenDone, {
    section: 'coach', detail: `The prompt is under **Coach → Voice practice prompts**. ${LIVE_HOW}${extra}`,
    scope: `Run it once (about ${Math.round((minutes - 10) / 2)} minutes), listen to the corrections, then run it a second time and use them. Ten minutes at the end for the corrections and two phrases into Anki.`,
    skip: 'Typing instead of talking, and asking it to judge your accent.',
    uses, teaches,
  });
const voice = (week: string, minutes: number, prompt: string, how: string, uses: ConceptId[]): FrenchTask =>
  task(`${week}-speak-2`, 'speak', minutes, `Talk with Gemini: *${prompt}*`, spokenDone, {
    section: 'coach', detail: `The prompt is under **Coach → Voice practice prompts**. ${LIVE_HOW} ${how}`,
    scope: `About ${minutes - 10} minutes of speaking, then 10 minutes saying each corrected sentence again.`,
    skip: 'Typing instead of talking, and asking it to judge your accent.',
    uses,
  });
/** Short interview rehearsals spread over the week. The answers and the drill prompt are on the page. */
const sayTask = (week: string, n: number, minutes: number): FrenchTask => {
  const level = n <= 17 ? 'A2' : 'B1';
  const answers = answersForWeek(n);
  const sessions = Math.round(minutes / (level === 'A2' ? 7 : 10));
  return task(`${week}-say`, 'speak', minutes, `Interview answers aloud: ${answers.map(answer => `« ${answer.question} »`).join(' and ')}`,
    `${sessions} short sessions on ${sessions} different days, and both answers said once without notes.`, {
      section: 'answers',
      detail: `Both are under **Interview answers**. Set the level to ${level} and add the new sentences to the version you already know.`,
      scope: `${sessions} sessions of ${Math.round(minutes / sessions)} minutes, one answer each: three rounds, a little faster every time. Do one of the sessions with Gemini, using the drill prompt, so that you also get follow-up questions.`,
      skip: 'Reading from the page after the first round, and rewriting the answer every day: keep it stable until it is easy.',
      uses: ['self-intro-work', 'passe-compose'],
    });
};
const writeTask = (week: string, minutes: number, title: string, how: string, uses: ConceptId[]): FrenchTask =>
  task(`${week}-write`, 'write', minutes, title, 'Fixed from the coach\'s hints, the final version said aloud once, and your two most useful corrections in Anki.', {
    detail: 'Use **Coach → Correct my writing** with **Hints first** on: it marks the mistakes, you fix them and send the text again, then you see the corrections.',
    scope: `${how}${/words\)/u.test(title) ? ' Stay within the word count in the title.' : ''}`,
    skip: 'A translator for whole sentences: write what you can, the coach helps with the rest.',
    uses,
  });

const anki = (week: string, phase: PhaseId): FrenchTask => task(`${week}-anki`, 'anki', 140,
  'Anki every day: reviews, 10 new words, and up to three cards of your own', 'Nothing due at the end of each day this week.', {
    resource: 'anki',
    detail: phase === 'a2'
      ? 'You reach about word 560 of the 5000-word deck as A2 starts. The first thousand words carry most everyday speech, so steady beats fast.'
      : 'You are past word 1,000 of the deck. From here, the cards from your own mistakes and your own job matter more than the next frequent word.',
    scope: 'About 20 minutes a day: all reviews, 10 new words, and at most three own cards a day from all your tasks together, corrections first. English or a situation on the front, only the correct French on the back, nouns with their article. Corrections carry the tag erreur.',
    skip: 'New cards on a day when reviews alone take 20 minutes.',
  });

const weekId = (n: number) => `w${String(n).padStart(2, '0')}`;
const unit = (n: number, phase: PhaseId, focus: string, tasks: FrenchTask[]): PlanUnit =>
  ({ id: weekId(n), kind: 'week', phase, startDay: (n - 1) * 7 + 1, length: 7, focus, tasks });

const pcTravel = 'https://apprendre.tv5monde.com/fr/exercices/premiere-classe/les-voyages';

function a2Week(n: number): PlanUnit {
  const w = weekId(n);
  const late = n >= 14;

  if (n === 17) {
    return unit(n, 'a2', 'End of A2: the last chapter, then an official DELF A2 sample under exam timing and the A2 checkpoint.', [
      anki(w, 'a2'),
      ...chapterTasks(w, chapters[7], 150),
      task(`${w}-mock`, 'mock', 180, 'Sit the official DELF A2 sample', 'All four parts done under timing, marked with the key and grids, and the four scores logged.', { mockId: 'mock-a2',
        detail: 'The papers, audio, key and grids are in **Mock exams**.',
        scope: 'Listening, reading and writing in one sitting with a timer, no pausing. Then the speaking part with a partner or with Gemini. Mark everything and log four scores out of 25.',
        skip: 'A dictionary, and a second attempt at any part.',
        teaches: ['delf-format'] }),
      task(`${w}-checkpoint`, 'checkpoint', 30, 'End-of-A2 checkpoint: rate yourself', 'Every statement rated, and your marks copied for Claude.', { checkpointId: 'cd-a2',
        detail: 'Anything at "Not yet" becomes a priority in the first B1 weeks.',
        scope: 'The A2 statements next to your mock score, then mark any week that ran long or lost you, then **Copy for Claude**.' }),
      easyTask(w, 1, 70, false),
      jffTask(w, 2, 90),
      sayTask(w, n, 20),
      exchange(w, 50, 'what you have learned in four months, and why you are learning French', ['passe-compose', 'futur-simple']),
      voice(w, 50, 'Standup role-play', 'Run it twice: once about real tasks from this week, once about an imaginary bug.', ['tech-work', 'passe-compose']),
      writeTask(w, 60, 'Rewrite your mock A2 writing', 'Take the mock\'s writing task and write it again from scratch, using the key and the grid.', ['delf-format']),
    ]);
  }

  const course = n === 9
    ? [
      task(`${w}-course-1`, 'course', 120, 'Première classe, module 7 (travel), steps 1–2: choosing a destination, booking with the passé composé', 'All eight series done once, and three travel words in Anki.', {
        resource: 'tv5-premiere-classe', url: `${pcTravel}#ssmodule563`,
        detail: 'The last Première classe module. Same routine as A1: each exercise once, then the transcript.',
        scope: `${link('Step 1', `${pcTravel}#ssmodule563`)} and ${link('step 2', `${pcTravel}#ssmodule564`)}: all four series of each, every exercise once, with **Transcription** on a second listen.`,
        skip: 'Redoing exercises for score.',
        teaches: ['transport', 'passe-compose'], uses: ['passe-compose'],
      }),
      task(`${w}-course-2`, 'course', 120, 'Première classe, module 7, steps 3–4: visiting, and telling the story of a trip', 'All eight series done once, and a real trip of yours told aloud in six sentences.', {
        resource: 'tv5-premiere-classe', url: `${pcTravel}#ssmodule565`,
        detail: 'Step 3 is tourist places and activities, with *c\'est / ce sont*; step 4 is *attendre* and *prendre* in the present, travel impressions, and telling a trip by message.',
        scope: `${link('Step 3', `${pcTravel}#ssmodule565`)} and ${link('step 4', `${pcTravel}#ssmodule566`)}: all four series of each, every exercise once. Then tell a real trip of yours aloud.`,
        skip: 'Redoing exercises for score.',
        teaches: ['transport'], uses: ['passe-compose'],
      }),
    ]
    : chapterTasks(w, chapters[n - 10], [120, 120]);

  const listen: FrenchTask[] = [easyTask(w, 1, 70, false)];
  listen.push(late ? linkedinTask(w, 2, 70, 'java') : fciTask(w, 2, 70));
  if (late) listen.push(jffTask(w, 3, 70));
  else if (n === 12) listen.push(task(`${w}-listen-3`, 'course', 70, 'TV5MONDE *La grammaire en A2*: passé composé or imparfait', 'Every exercise in the alternance part done once, and five sentences about last weekend using both tenses.', {
    resource: 'tv5-grammaire-a2', url: `${TV5}/la-grammaire-en-a2/le-passe-compose-et-limparfait#ssmodule715`,
    detail: 'It pairs with Lawless unit 22 this week.',
    scope: 'Étape 04 only, *L\'alternance passé composé / imparfait* (12 exercises): every exercise once, transcript on the second listen.',
    skip: 'Étapes 01–03 (the introduction and the forms of each tense: Français Interactif covered them in weeks 10 and 11), and étapes 05–06 (time markers and the review): optional.',
    teaches: ['pc-vs-imparfait'], uses: ['passe-compose', 'imparfait'],
  }));
  else listen.push(task(`${w}-listen-3`, 'listen', 70, 'TV5MONDE A2: two video series on work or daily life', 'Two series done, each without and then with the transcript.', {
    resource: 'tv5-a2', url: `${TV5}/a2-elementaire`,
    detail: 'Filter the catalog by a theme you care about.',
    scope: 'Two series, about four short exercises each: once without the transcript, then with it.',
    skip: 'A third series, and redoing for score.',
  }));

  const speaking: Record<number, [string, ConceptId[], FrenchTask]> = {
    9: ['a trip you took', ['passe-compose'], rolePlay(w, 40, 'Tell a colleague about your weekend', ['passe-compose'])],
    10: ['your neighborhood in Ho Chi Minh City', ['neighborhood'], rolePlay(w, 40, 'Tell a colleague about your weekend', ['passe-compose-etre'], ' Use at least three verbs with être in the passé composé.')],
    11: ['Tết and a festival you love', ['celebrations'], voice(w, 40, 'Conversation partner', 'Talk about holidays when you were a child: that is the imparfait.', ['imparfait'])],
    12: ['your home, and the city you grew up in', ['home', 'imparfait'], rolePlay(w, 40, 'Order at a café and pay', ['cafe', 'y-en'], ' Set the level to A2, and ask the server a question about the menu.')],
    13: ['a news story you read this week', ['media', 'pc-vs-imparfait'], rolePlay(w, 40, 'Daily standup update', ['passe-compose', 'futur-proche'], '', ['tech-work'])],
    14: ['sport, health and how you relax', ['body-health'], rolePlay(w, 40, 'Daily standup update', ['tech-work'], ' Give the update about real tasks from your week.')],
    15: ['your studies and your software engineering degree', ['studies'], voice(w, 40, 'Standup role-play', 'Do it three times and try to drop one hesitation each time.', ['tech-work'])],
    16: ['your job and your plans for next year', ['work-life', 'futur-simple'], rolePlay(w, 40, 'Job interview for a French-speaking track', ['self-intro-work', 'work-life'], ' It is a B1 scenario: set the level to A2 and keep your answers short.')],
  };
  const [topic, topicUses, second] = speaking[n];

  const writing: Record<number, [string, string, ConceptId[]]> = {
    9: ['Email a friend about a trip (60–80 words)', 'Where you went, what you did, how it was. Use the passé composé.', ['passe-compose']],
    10: ['Describe your neighborhood for a French visitor (80 words)', 'What is there, where things are, what you like. Use ce, cette, ces.', ['neighborhood', 'demonstratives']],
    11: ['Tell how your family celebrated Tết when you were a child (80–100 words)', 'Habits and scenery in the imparfait, one event in the passé composé.', ['imparfait', 'passe-compose']],
    12: ['A message to a landlord about a problem in your flat (80 words)', 'Polite and clear: what is wrong, what you would like. Use y or en once.', ['home', 'y-en']],
    13: ['Comment on a news item (80–100 words)', 'Say what happened and what you think. Use qui and que in at least two sentences.', ['relative-pronouns', 'pc-vs-imparfait']],
    14: ['Advice to a colleague who works too much (80–100 words)', 'Use il faut, il est important de, and the imperative.', ['il-faut', 'imperative']],
    15: ['Your studies and why you chose software engineering (100 words)', 'Use il y a meaning "ago", savoir and connaître once each, and one sentence with il faut que + subjunctive.', ['il-y-a', 'savoir-connaitre', 'subjunctive']],
    16: ['Where you will be in a year: your job and your French (100–120 words)', 'Say how long you have worked where you are with depuis, then use the simple future, and one sentence with je doute que.', ['depuis-pendant', 'futur-simple', 'subjunctive-triggers']],
  };
  const [writeTitle, writeHow, writeUses] = writing[n];

  const focus: Record<number, string> = {
    9: 'A2 begins: finish Première classe with travel and your first stories in the past.',
    10: 'The city and the passé composé with être: say where you went and what you did.',
    11: 'Celebrations and the imparfait: describe how things used to be.',
    12: 'Home, the pronouns y and en, and choosing between passé composé and imparfait.',
    13: 'Media and narrating a story; start the daily standup in French.',
    14: 'Health and advice with il faut. The news in simple French becomes a daily habit.',
    15: 'Studies and your first subjunctive, after il faut que.',
    16: 'Working life: depuis, the future, and the job-interview role-play for the first time.',
  };

  return unit(n, 'a2', focus[n], [
    anki(w, 'a2'),
    ...course,
    lawlessTask(w, n, 60),
    readTask(w, n, 25),
    ...listen,
    sayTask(w, n, 35),
    exchange(w, 40, topic, topicUses),
    second,
    writeTask(w, 50, writeTitle, writeHow, writeUses),
  ]);
}

// ─── B1: TV5MONDE B1 and Mieux se comprendre, Tex grammar at B1, DELF practice, work scenarios ──────
const mieux = [
  { slug: 'les-defis-de-la-communication-interculturelle', title: 'Les défis de la communication interculturelle', english: 'the challenges of intercultural communication', series: 8 },
  { slug: 'la-notion-de-culture', title: 'La notion de culture', english: 'what culture means', series: 5 },
  { slug: 'la-culture-en-action', title: 'La culture en action', english: 'culture in action', series: 10 },
  { slug: 'les-competences-interculturelles', title: 'Les compétences interculturelles', english: 'intercultural skills', series: 6 },
];
const mieuxTask = (week: string, slot: number, index: number): FrenchTask => {
  const module = mieux[index];
  // Each series is one short video with 4 exercises, about 18 minutes, so five fit in 90 minutes.
  const take = Math.min(5, module.series);
  return task(`${week}-course-${slot}`, 'course', 90, `TV5MONDE *Mieux se comprendre*, module ${index + 1}: *${module.title}*`, `${take === module.series ? 'All' : 'The first'} ${take} series done, and one situation you have lived noted for your exchange partner.`, {
    resource: 'tv5-mieux', url: `${TV5}/mieux-se-comprendre/${module.slug}`,
    detail: `A B1 module on ${module.english}. Tell your noted situation, with clients or colleagues, to your exchange partner this week.`,
    scope: take === module.series
      ? `All ${take} series of the module, in order: each video once with the transcript off, then its 4 exercises.`
      : `Series 1–${take} of the module's ${module.series}, in order: each video once with the transcript off, then its 4 exercises.`,
    skip: take === module.series ? 'Redoing exercises for score.' : `Series ${take + 1 === module.series ? module.series : `${take + 1}–${module.series}`}: optional, for a week with time left.`,
  });
};
const tv5B1 = (week: string, slot: number, theme: string, minutes = 60): FrenchTask =>
  task(`${week}-course-${slot}`, 'course', minutes, `TV5MONDE B1: two video series on ${theme}`, 'Two series done, and one video summarized aloud in five sentences.', {
    resource: 'tv5-b1', url: `${TV5}/b1-intermediaire`,
    detail: 'Pick series on the theme from the B1 catalog: filter by theme, and choose series with four exercises, not the one-exercise *exercice flash* items.',
    scope: 'Two series: each once without the transcript, then read the transcript and replay the parts you missed. Then summarize one video aloud.',
    skip: 'A third series.',
  });

const b1Grammar: Record<number, [string, string, ConceptId[], ConceptId[]]> = {
  18: ['Telling a story in the past: passé composé, imparfait and plus-que-parfait', `${tex('Narration', 'tap8')} (read it: it has no exercises) · ${tex('Plus-que-parfait', 'tap9')} with its 12 exercises. Then write the story of your first week at work using all three tenses.`, ['pc-vs-imparfait', 'plus-que-parfait'], ['passe-compose', 'imparfait']],
  19: ['Relative pronouns: qui, que, où, dont, ce qui, ce que', `${tex('qui and que', 'pror1')} · ${tex('ce qui and ce que', 'pror2')} · ${tex('dont, où, lequel', 'pror3')}. Describe three tools you use at work with a relative clause each.`, ['relative-pronouns'], ['relative-pronouns']],
  20: ['The subjunctive: forms and the most common triggers', `${tex('Regular forms', 'tas1')} · ${tex('Irregular forms', 'tas2')} · ${tex('Will, emotion, desire', 'tas4')}. Write ten sentences starting *Je voudrais que…* or *Il faut que…*.`, ['subjunctive', 'subjunctive-triggers'], ['subjunctive']],
  21: ['Conjunctions that take the subjunctive, and how to avoid it', `${tex('Conjunctions with the subjunctive', 'tas5')} · ${tex('Ways to avoid the subjunctive', 'tas8')}. Bien que, pour que, avant que: three sentences each about your projects.`, ['subjunctive-triggers', 'connectors'], ['subjunctive']],
  22: ['The conditional and si clauses: polite requests and hypotheses', `${tex('Conditional', 'tac1')} · ${tex('Past conditional', 'tac2')} · ${tex('Si clauses', 'tac3')}. Write the interview answer "What would you change in your last project?"`, ['conditional', 'si-clauses'], ['conditional', 'imparfait']],
  23: ['Connecting ideas for an argument: car, donc, pourtant, cependant', `${tex('Coordinating conjunctions', 'con2')} (*et, mais, ou, ni, car, donc*) · ${tex('Subordinating conjunctions', 'con3')}. Neither page has *pourtant* or *cependant*, so ask **Coach → Ask about French** for *pourtant, cependant, toutefois, en revanche, par conséquent* with two examples each. Then rewrite last week's essay using six different connectors.`, ['connectors'], []],
  24: ['Two object pronouns in one sentence: je le lui ai dit', `${tex('Order of object pronouns', 'pro9')} · ${tex('y', 'pro6')} · ${tex('en', 'pro7')}. Say ten sentences about sending, giving and explaining things to colleagues.`, ['object-pronouns', 'y-en'], ['object-pronouns', 'y-en']],
  25: ['Reported speech, the passive and the present participle', `${tex('Reported speech in the past', 'tad2')} · ${tex('Active vs passive', 'tav1')} · ${tex('Present participle', 'vpp1')}. Report what a client told you about a bug.`, ['reported-speech'], ['passe-compose', 'imparfait']],
  26: ['Your ten most frequent mistakes', 'In Anki, open Browse and search for tag:erreur, then add what your exchange notes show. List the ten mistakes you make most, look each one up in Tex\'s French Grammar, and write two correct sentences for each.', [], []],
};
const grammarTask = (week: string, n: number): FrenchTask => {
  const [title, how, teaches, uses] = b1Grammar[n];
  return task(`${week}-grammar`, 'course', 100, `Grammar: ${title}`, n === 26 ? 'Ten mistakes listed, each with two correct sentences.' : 'Every linked point read with its exercises done, and the writing at the end corrected by the coach.', {
    resource: 'tex-grammar', detail: 'Each Tex\'s French Grammar page has an explanation, a short dialogue and self-check exercises.',
    scope: how,
    skip: n === 26 ? 'Mistakes you made only once.' : 'The other Tex chapters each page links to.',
    teaches, uses,
  });
};

const delfEssay = (week: string, minutes: number, topic: string): FrenchTask =>
  task(`${week}-write`, 'write', minutes, `DELF B1 writing: ${topic} (at least 160 words, 45 minutes)`, 'Written in 45 minutes, scored with the **DELF B1 estimate**, and rewritten once.', {
    detail: 'Paste it into **Coach → Correct my writing** at level B1, with **Hints first** off, to get the **DELF B1 estimate**.',
    scope: 'One essay: your opinion, two arguments with examples, and a conclusion. 45 minutes on the clock for the first draft, then one rewrite.',
    skip: 'A dictionary during the 45 minutes, and a third draft.',
    uses: ['connectors', 'delf-format'],
  });

function b1Week(n: number): PlanUnit {
  const w = weekId(n);
  const tasks: FrenchTask[] = [anki(w, 'b1')];
  const mock = { 20: 'mock-b1-1', 24: 'mock-b1-2' } as Record<number, string>;

  if (n === 18) tasks.push(
    task(`${w}-course-1`, 'course', 90, 'Read the DELF B1 candidate handbook, then one TV5MONDE B1 series', 'The four parts, their timing and the pass mark known, the registration dates in your calendar, and one series done.', {
      resource: 'fei-delf-b1', url: `${FEI}/document/manuel-candidat-delf-b1`,
      detail: 'The pass mark is 50/100, with at least 5/25 in each skill. The DELF fit in the progress panel shows the next sessions.',
      scope: 'The handbook\'s sections on the four parts and the marking, then one TV5MONDE B1 series.',
      skip: 'The handbook\'s administrative sections (accommodations, appeals).',
      teaches: ['delf-format'], uses: ['delf-format'],
    }),
    tv5B1(w, 2, 'work and the workplace'),
  );
  else if (mock[n]) tasks.push(task(`${w}-mock`, 'mock', 180, n === 20 ? 'Official DELF B1 sample 1, as a diagnostic' : 'Official DELF B1 sample 2, under full exam conditions', 'All four parts done, marked with the key and grids, and the four scores logged.', {
    mockId: mock[n],
    detail: n === 20
      ? 'It shows which skill needs the most work in weeks 21–23.'
      : 'The weakest two skills are what the final week redoes.',
    scope: 'Listening, reading and writing in one sitting with real timings, no pausing the audio. Speaking with a partner or the DELF voice prompt in Gemini. Log four scores out of 25.',
    skip: 'A dictionary, and retakes.',
    uses: ['delf-format'],
  }));
  else if (n === 26) tasks.push(
    task(`${w}-mock`, 'mock', 150, 'Final mock: redo your two weakest skills', 'Two parts sat under timing, marked, and all four scores logged.', { mockId: 'mock-b1-final',
      detail: 'Use your sample 2 scores to choose. Sample 1 and 2 are already marked, so the paper is the DELF B1 junior/scolaire Exemple 1 (in **Mock exams**): same parts, same timings, new texts.',
      scope: 'Your two weakest parts from sample 2, on the junior Exemple 1 paper, under exam timing (listening 25 minutes with the *Intégralité de l\'audio* track, reading 45, writing 45), marked with its key and the grids.',
      skip: 'The two parts you already pass comfortably.',
      uses: ['delf-format'] }),
    task(`${w}-checkpoint`, 'checkpoint', 30, 'End-of-B1 checkpoint: rate yourself', 'Every statement rated, and your marks copied for Claude.', { checkpointId: 'cd-b1',
      detail: 'Then plan the next step: the DELF session that fits, or B2.',
      scope: 'The B1 statements next to your final mock, then **Copy for Claude**.' }),
  );
  else {
    const courses: Record<number, FrenchTask[]> = {
      19: [mieuxTask(w, 1, 0), tv5B1(w, 2, 'technology')],
      21: [mieuxTask(w, 1, 1), tv5B1(w, 2, 'society and daily life')],
      22: [mieuxTask(w, 1, 2), tv5B1(w, 2, 'work and careers')],
      23: [mieuxTask(w, 1, 3), tv5B1(w, 2, 'the environment or health')],
      25: [tv5B1(w, 1, 'technology and the economy', 90), tv5B1(w, 2, 'news and current events')],
    };
    tasks.push(...courses[n]);
  }

  tasks.push(grammarTask(w, n));

  const linkedin = n <= 20 ? 'java' : n <= 23 ? 'agile' : 'cloud';
  tasks.push(
    jffTask(w, 1, 80),
    // InnerFrench episodes run 28-35 minutes early on and up to an hour later, and get harder as they go,
    // so the B1 weeks take one a week from the start of the archive: episodes 1-4.
    n % 2 === 0 ? easyTask(w, 2, 80, true) : task(`${w}-listen-2`, 'listen', 80, `InnerFrench: episode ${(n - 17) / 2}`, 'The episode heard once in full, its first 15 minutes again with the transcript, and a one-minute spoken opinion.', {
      resource: 'innerfrench', url: 'https://innerfrench.com/podcast/',
      detail: 'The archive lists the newest episodes first, and they get harder as the numbers rise: go to the last page for the early ones. Each runs about 30 minutes.',
      scope: `Episode ${(n - 17) / 2} only: once in full without the transcript (walking or commuting), then the first 15 minutes again reading the transcript linked from the episode page. Then say aloud whether you agree with the host, and why, in a minute.`,
      skip: 'A second episode, newer episodes (they run up to an hour), and the paid courses the site advertises.',
    }),
    linkedinTask(w, 3, 60, linkedin),
  );
  // The minutes come from one TV5MONDE B1 slot and part of LinkedIn; mock weeks have no reading text.
  const heavy = n === 20 || n === 24 || n === 26;
  tasks.push(sayTask(w, n, heavy ? 20 : 30));
  if (!heavy) tasks.push(readTask(w, n, 20));

  const speaking: Record<number, [string, FrenchTask]> = {
    18: ['why you are learning French and what you want from it', rolePlay(w, 50, 'DELF B1 speaking, part 2: interaction', ['delf-format'])],
    19: ['a misunderstanding you once had with someone from another culture', voice(w, 50, 'Conversation partner', 'Ask it to raise the level to B1 and to push you to explain your opinions.', ['pc-vs-imparfait'])],
    20: ['how the mock felt, and what you will change', voice(w, 50, 'DELF B1 speaking simulation', 'If you already did the mock\'s speaking with a partner, use this as a second try on new topics.', ['delf-format'])],
    21: ['a decision you made at work and why', rolePlay(w, 50, 'DELF B1 speaking, part 2: interaction', ['delf-format', 'connectors'], ' Ask for a new scenario the second time.')],
    22: ['the job you want and why', rolePlay(w, 50, 'Job interview for a French-speaking track', ['self-intro-work', 'conditional'], ' It will ask questions from your **Interview answers**, plus some you have not prepared.')],
    23: ['a project you are proud of', rolePlay(w, 50, 'Job interview for a French-speaking track', ['self-intro-work', 'connectors'], ' Answer for about two minutes each time, without notes.')],
    24: ['a news story and what you think of it', voice(w, 50, 'DELF B1 speaking simulation', 'Use it for the mock\'s speaking part if you have no partner.', ['delf-format'])],
    25: ['a bug you once fixed, in a project or at university', rolePlay(w, 50, 'Explain a bug to a client', ['tech-work', 'reported-speech'], ' For the second run, use *Standup role-play* at level B1 instead.')],
    26: ['what six months of French changed for you', voice(w, 50, 'DELF B1 speaking simulation', 'One last full run. Compare its score with sample 2.', ['delf-format'])],
  };
  const [topic, second] = speaking[n];
  tasks.push(exchange(w, 50, topic), second);

  const essays: Record<number, string> = {
    18: 'should companies let people work from home?',
    19: 'is it better to live in a big city or a small town?',
    21: 'should everyone learn a second foreign language at school?',
    22: 'are social networks good for friendship?',
    23: 'would you accept a better-paid job far from your family?',
    25: 'should artificial intelligence write code instead of developers?',
    26: 'is it worth learning a new language as an adult?',
  };
  tasks.push(n === 20 || n === 24
    ? task(`${w}-write`, 'write', 80, 'Rewrite your mock essay', 'Every error fixed, and the coach\'s B1 estimate compared with your mock mark.', {
      detail: 'Paste it into **Coach → Correct my writing** at level B1.',
      scope: 'The essay from this week\'s mock: fix every error the key and the grid point to, then make it more natural.',
      skip: 'Writing a new essay this week.',
      uses: ['delf-format'] })
    : delfEssay(w, 80, essays[n]));

  const focus: Record<number, string> = {
    18: 'B1 begins: learn the DELF B1 format, and tell longer stories in the past.',
    19: 'Intercultural communication and relative pronouns: say more in one sentence.',
    20: 'Official DELF B1 sample 1 as a diagnostic, and the subjunctive.',
    21: 'Culture in practice and DELF-style arguments. Work on the weakest skill from sample 1.',
    22: 'The job interview in French, and the conditional for polite requests and hypotheses.',
    23: 'Interview answers without notes, and connectors for a clear argument.',
    24: 'Official DELF B1 sample 2 under full exam conditions.',
    25: 'French at work: explain a bug to a client and run a standup at B1.',
    26: 'The finish line: final mock, end-of-B1 checkpoint, and what comes next.',
  };
  return unit(n, 'b1', focus[n], tasks);
}

export const a2b1Units: PlanUnit[] = [
  ...Array.from({ length: 9 }, (_, i) => a2Week(i + 9)),
  ...Array.from({ length: 9 }, (_, i) => b1Week(i + 18)),
];
