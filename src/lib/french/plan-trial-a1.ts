import type { FrenchTask, PhaseId, PlanUnit, TaskKind } from './types';

/**
 * Days 1–56: the trial (90 minutes) and A1 (120 minutes), written day by day.
 * Every link was opened on 2026-12-02 (TV5MONDE steps, Lawless units, RFI episodes, playlists).
 */

const TV5 = 'https://apprendre.tv5monde.com/fr/exercices';
const LAW = 'https://www.lawlessfrench.com';
const YT = 'https://www.youtube.com/playlist?list=';

const task = (id: string, kind: TaskKind, minutes: number, title: string, extra: Partial<FrenchTask> = {}): FrenchTask =>
  ({ id, kind, minutes, title, ...extra });
const link = (label: string, url: string) => `[${label}](${url})`;

// TV5MONDE Première classe: each step has four series, done as two halves (vocabulary + grammar, then pronunciation + culture).
type Step = { anchor: number; title: string; series: [string, string][] };
type Module = { title: string; url: string; steps: Step[] };
const pcModules: Module[] = [
  { title: 'Greetings', url: `${TV5}/premiere-classe/les-salutations`, steps: [
    { anchor: 539, title: 'Giving your personal details', series: [['vocabulaire-letat-civil', 'Vocabulary: personal details'], ['grammaire-les-questions-pour-faire-connaissance', 'Grammar: getting-to-know-you questions'], ['prononciation-le-e-final-non-prononce', 'Pronunciation: the silent final e'], ['cultures-tu-ou-vous', 'Culture: tu or vous?']] },
    { anchor: 538, title: 'Introducing yourself', series: [['vocabulaire-les-professions', 'Vocabulary: jobs'], ['grammaire-le-verbe-etre-et-le-verbe-sappeler-au-present', 'Grammar: être and s\'appeler'], ['prononciation-les-lettres-de-lalphabet', 'Pronunciation: the alphabet'], ['cultures-donner-son-nom-et-son-prenom-dans-le-bon-ordre', 'Culture: first name and surname order']] },
    { anchor: 540, title: 'Talking about the people close to you', series: [['vocabulaire-la-famille', 'Vocabulary: family'], ['grammaire-les-possessifs-mon-ma-mes-etc', 'Grammar: mon, ma, mes'], ['prononciation-la-relation-son-graphie-i-e', 'Pronunciation: sounds and spellings'], ['cultures-saluer-quelquun', 'Culture: greeting someone']] },
    { anchor: 541, title: 'Saying where you are from', series: [['vocabulaire-les-nationalites', 'Vocabulary: nationalities'], ['grammaire-au-en-aux-nom-de-ville-ou-de-pays', 'Grammar: au, en, aux with places'], ['prononciation-la-nationalite-au-masculin-et-au-feminin', 'Pronunciation: masculine and feminine nationalities'], ['cultures-nationalites-et-professions-masculin-et-feminin', 'Culture: masculine and feminine job titles']] },
  ] },
  { title: 'Free time', url: `${TV5}/premiere-classe/les-loisirs`, steps: [
    { anchor: 542, title: 'Talking about your activities', series: [['vocabulaire-les-loisirs', 'Vocabulary: hobbies'], ['grammaire-le-verbe-aimer-au-present', 'Grammar: aimer'], ['prononciation-laccentuation-de-la-derniere-syllabe', 'Pronunciation: stress on the last syllable'], ['cultures-les-habitudes-dans-les-lieux-publics', 'Culture: habits in public places']] },
    { anchor: 543, title: 'Suggesting an outing', series: [['vocabulaire-les-sorties', 'Vocabulary: going out'], ['grammaire-proposer-avec-est-ce-que-et-avec-lintonation', 'Grammar: suggesting with est-ce que and intonation'], ['prononciation-monter-la-voix-dans-une-question-0', 'Pronunciation: rising voice in questions'], ['cultures-proposer-une-sortie', 'Culture: suggesting an outing']] },
    { anchor: 544, title: 'Ordering at a café', series: [['vocabulaire-les-commandes-au-cafe-au-restaurant', 'Vocabulary: ordering'], ['grammaire-le-futur-proche', 'Grammar: the near future'], ['prononciation-le-e-interdit', 'Pronunciation: the e you must not drop'], ['cultures-les-cafes-les-restaurants', 'Culture: cafés and restaurants']] },
    { anchor: 545, title: 'Finding out about an event', series: [['vocabulaire-les-mois-les-jours-etc', 'Vocabulary: days and months'], ['grammaire-dire-le-temps-quil-fait', 'Grammar: the weather'], ['prononciation-la-derniere-syllabe-et-les-numeros-de-telephone', 'Pronunciation: phone numbers'], ['cultures-sadresser-un-inconnu', 'Culture: speaking to a stranger']] },
  ] },
  { title: 'Housing', url: `${TV5}/premiere-classe/le-logement`, steps: [
    { anchor: 546, title: 'Describing a home', series: [['vocabulaire-les-pieces-du-logement', 'Vocabulary: rooms'], ['grammaire-laccord-et-la-place-des-adjectifs', 'Grammar: adjective agreement and position'], ['prononciation-la-consonne-finale-souvent-non-prononcee', 'Pronunciation: silent final consonants'], ['cultures-limportance-de-la-maison', 'Culture: what home means']] },
    { anchor: 547, title: 'Saying what is wrong', series: [['vocabulaire-les-objets-dans-un-logement', 'Vocabulary: things at home'], ['grammaire-beaucoup-trop-tres', 'Grammar: beaucoup, trop, très'], ['prononciation-lenchainement-consonantique', 'Pronunciation: linking consonants'], ['cultures-lacces-au-logement', 'Culture: finding a place to live']] },
    { anchor: 548, title: 'Meeting your neighbors', series: [['vocabulaire-le-quartier', 'Vocabulary: the neighborhood'], ['grammaire-les-verbes-aller-et-venir', 'Grammar: aller and venir'], ['prononciation-les-gestes-avec-les-groupes-de-mots', 'Pronunciation: word groups'], ['cultures-engager-la-conversation', 'Culture: starting a conversation']] },
    { anchor: 549, title: 'Inviting someone home', series: [['vocabulaire-les-meubles-et-les-couleurs', 'Vocabulary: furniture and colors'], ['grammaire-les-pronoms-toniques-moi-toi-et-la-preposition-chez', 'Grammar: moi, toi and chez'], ['prononciation-lintonation-dans-la-phrase-qui-continue', 'Pronunciation: intonation mid-sentence'], ['cultures-inviter-quelquun', 'Culture: inviting someone']] },
  ] },
  { title: 'Meals', url: `${TV5}/premiere-classe/les-repas`, steps: [
    { anchor: 550, title: 'Food shopping', series: [['vocabulaire-les-aliments', 'Vocabulary: food'], ['grammaire-pluriel-des-noms-et-articles-indefinis-un-une-des', 'Grammar: plurals and un, une, des'], ['prononciation-la-liaison', 'Pronunciation: liaison'], ['cultures-les-habitudes-alimentaires', 'Culture: eating habits']] },
    { anchor: 551, title: 'Prices and weights', series: [['vocabulaire-les-nombres', 'Vocabulary: numbers'], ['grammaire-linterrogation-avec-combien-et-les-demonstratifs', 'Grammar: combien and ce, cette, ces'], ['prononciation-lintonation-avec-le-mot-interrogatif', 'Pronunciation: intonation with question words'], ['cultures-lhoraire-et-la-duree-des-repas', 'Culture: mealtimes']] },
    { anchor: 552, title: 'Cooking', series: [['vocabulaire-dans-la-cuisine', 'Vocabulary: the kitchen'], ['grammaire-les-verbes-linfinitif', 'Grammar: verbs in the infinitive'], ['prononciation-lenchainement-vocalique', 'Pronunciation: linking vowels'], ['cultures-la-maniere-de-manger', 'Culture: how people eat']] },
    { anchor: 553, title: 'Sharing a meal', series: [['vocabulaire-table', 'Vocabulary: at the table'], ['grammaire-le-verbe-avoir-au-present-et-il-y', 'Grammar: avoir and il y a'], ['prononciation-le-son-o', 'Pronunciation: the o sound'], ['cultures-les-usages-pendant-les-repas', 'Culture: table manners']] },
  ] },
  // The module's own address returns 404; its catalog page works and has the same steps.
  { title: 'Work', url: 'https://apprendre.tv5monde.com/fr/taxonomy/term/536', steps: [
    { anchor: 554, title: 'Talking about your job', series: [['vocabulaire-au-bureau', 'Vocabulary: at the office'], ['grammaire-les-verbes-pouvoir-devoir-et-vouloir-au-present', 'Grammar: pouvoir, devoir, vouloir'], ['prononciation-lintonation-dans-la-phrase', 'Pronunciation: sentence intonation'], ['cultures-la-place-des-femmes-dans-le-monde-du-travail', 'Culture: women at work']] },
    { anchor: 555, title: 'Getting to work', series: [['vocabulaire-les-moyens-de-transport-et-les-directions', 'Vocabulary: transport and directions'], ['grammaire-les-prepositions-de-lieu', 'Grammar: prepositions of place'], ['prononciation-lelision-et-leffacement-0', 'Pronunciation: elision and dropped sounds'], ['cultures-la-ponctualite', 'Culture: punctuality']] },
    { anchor: 556, title: 'Working conditions', series: [['vocabulaire-les-conditions-de-travail', 'Vocabulary: working conditions'], ['grammaire-le-verbe-faire', 'Grammar: faire'], ['prononciation-le-son-o-eu', 'Pronunciation: o and eu'], ['cultures-le-temps-de-travail-et-les-conges', 'Culture: working hours and leave']] },
    { anchor: 557, title: 'Hello and goodbye at work', series: [['vocabulaire-saluer-et-prendre-conge', 'Vocabulary: hello and goodbye'], ['grammaire-limperatif', 'Grammar: the imperative'], ['prononciation-le-son-z-j', 'Pronunciation: z and j'], ['cultures-au-telephone', 'Culture: on the phone']] },
  ] },
  { title: 'Health', url: `${TV5}/premiere-classe/la-sante`, steps: [
    { anchor: 558, title: 'Health and mood', series: [['vocabulaire-dans-la-salle-de-bain', 'Vocabulary: the bathroom'], ['grammaire-la-negation', 'Grammar: negation'], ['prononciation-le-son', 'Pronunciation: the nasal sound in "an"'], ['cultures-avec-qui-parler-de-ses-problemes-de-sante-et-de-son-intimite', 'Culture: who to talk to about health']] },
    { anchor: 559, title: 'Booking a doctor', series: [['vocabulaire-les-consultations-chez-le-medecin', 'Vocabulary: at the doctor'], ['grammaire-dire-lheure', 'Grammar: telling the time'], ['prononciation-les-sons-p-v-et-b', 'Pronunciation: p, v and b'], ['cultures-securite-sociale-et-assurance-maladie', 'Culture: health insurance']] },
    { anchor: 560, title: 'Saying where it hurts', series: [['vocabulaire-les-parties-du-corps', 'Vocabulary: the body'], ['grammaire-avoir-mal', 'Grammar: avoir mal'], ['prononciation-les-sons-u-et-y-ou-et-u', 'Pronunciation: ou and u'], ['cultures-les-vaccins-et-la-perception-de-la-douleur', 'Culture: vaccines and pain']] },
    { anchor: 561, title: 'Getting treatment', series: [['vocabulaire-la-pharmacie', 'Vocabulary: the pharmacy'], ['grammaire-il-faut-infinitif', 'Grammar: il faut + infinitive'], ['prononciation-le-h-francais', 'Pronunciation: the French h'], ['cultures-tabac-ou-anti-tabac', 'Culture: smoking']] },
  ] },
];
const series = (slug: string) => `${TV5}/a1-debutant/${slug}`;

/** Halves in order: module 1 step 1 first half, second half, step 2 first half, … */
const pcHalves = pcModules.flatMap((module, m) => module.steps.flatMap((step, s) => [0, 1].map(half => ({ module, m, step, s, half }))));
function pcTask(id: string, half: typeof pcHalves[number], minutes: number): FrenchTask {
  const [a, b] = half.half === 0 ? [half.step.series[0], half.step.series[1]] : [half.step.series[2], half.step.series[3]];
  const part = half.half === 0 ? 'vocabulary and grammar' : 'pronunciation and culture';
  return task(id, 'course', minutes, `Première classe, module ${half.m + 1} step ${half.s + 1} (${part}): *${half.step.title}*`, {
    resource: 'tv5-premiere-classe', url: `${half.module.url}#ssmodule${half.step.anchor}`,
    detail: `Two series of about four exercises: ${link(a[1], series(a[0]))} and ${link(b[1], series(b[0]))}. Try each exercise first, then turn on the transcript and replay. ${half.half === 0 ? 'Add the five most useful new words to Anki, with their article.' : 'Say every answer aloud, copying the speaker\'s rhythm.'}`,
  });
}

// Lawless French for Beginners, units 1–15 (A1). Unit 15's own "vouloir" link is broken, so it points to Le Conjugueur.
const lawlessUnits: Record<number, [string, string][]> = {
  1: [['Greetings', '/vocabulary/greetings/'], ['Introductions', '/vocabulary/introductions/'], ['Why bonjour matters', '/listening/de-limportance-de-dire-bonjour/'], ['Alphabet', '/pronunciation/alphabet/'], ['Nouns', '/grammar/nouns/'], ['Introduction to verbs', '/grammar/introduction-to-verbs/']],
  2: [['Politeness', '/vocabulary/politeness/'], ['How are you?', '/vocabulary/how-are-you-fine/'], ['La bise', '/listening/bise-a-la-francaise/'], ['Vowels', '/pronunciation/vowels-for-beginners/'], ['Definite article', '/grammar/definite-article/'], ['Subject pronouns', '/grammar/subject-pronouns/'], ['Regular -er verbs', '/grammar/regular-er-verbs/']],
  3: [['Essential French', '/vocabulary/essential-french/'], ['The sound i', '/pronunciation/i/'], ['tu vs vous', '/grammar/subject-pronouns-tu-vs-vous/'], ['Present tense', '/grammar/present-tense/']],
  4: [['Numbers', '/vocabulary/numbers-and-counting/'], ['Listening: numbers 0–9', '/listening/numbers-0-9/'], ['The sound a', '/pronunciation/a/'], ['The sound o', '/pronunciation/o/'], ['il y a', '/expressions/il-y-a/'], ['avoir', '/grammar/avoir-lesson/']],
  5: [['Telling time', '/grammar/telling-time/'], ['The letter e', '/pronunciation/e/'], ['Indefinite article', '/grammar/indefinite-article/'], ['c\'est vs il est', '/grammar/cest-vs-il-est/']],
  6: [['Calendar', '/vocabulary/calendar/'], ['The sound u', '/pronunciation/u/'], ['être', '/grammar/etre-lesson/'], ['Regular -ir verbs', '/grammar/regular-ir-verbs/']],
  7: [['Dates', '/grammar/dates/'], ['Saying goodbye', '/vocabulary/parting-words/'], ['Accents', '/pronunciation/accents/'], ['aller', '/grammar/aller-lesson/']],
  8: [['Weather', '/vocabulary/weather/'], ['The letter h', '/pronunciation/h/'], ['faire', '/grammar/faire-lesson/'], ['Adjectives', '/grammar/adjectives/'], ['Listening: introduce yourself', '/listening/introduce-yourself/']],
  9: [['Food', '/vocabulary/food/'], ['Nasal vowels', '/pronunciation/nasal-vowels/'], ['Partitive article', '/grammar/partitive-article/'], ['pouvoir', '/grammar/pouvoir-lesson/']],
  10: [['Feelings', '/vocabulary/feelings/'], ['Consonants', '/pronunciation/consonants-for-beginners/'], ['est-ce que', '/expressions/est-ce-que/'], ['Negative adverbs', '/grammar/negative-adverbs/']],
  11: [['Family', '/vocabulary/family/'], ['Drinks', '/vocabulary/drinks/'], ['The letter b', '/pronunciation/b/'], ['The letter d', '/pronunciation/d/'], ['The preposition de', '/grammar/de-preposition/'], ['Possessive de', '/grammar/possessive-de/'], ['venir and the recent past', '/grammar/venir-recent-past/']],
  12: [['Body', '/vocabulary/body/'], ['Toiletries', '/vocabulary/toiletries-and-cosmetics/'], ['The letter c', '/pronunciation/c/'], ['Pronominal verbs', '/grammar/pronominal-verbs/'], ['Reflexive verbs', '/grammar/reflexive-verbs/']],
  13: [['Clothing', '/vocabulary/clothing/'], ['Colors', '/vocabulary/colors/'], ['The letter f', '/pronunciation/f/'], ['The letter p', '/pronunciation/p/'], ['Inversion', '/grammar/inversion/']],
  14: [['Descriptions', '/vocabulary/descriptions/'], ['The letter g', '/pronunciation/g/'], ['The preposition à', '/grammar/a-preposition/'], ['Stem-changing verbs', '/grammar/stem-changing-verbs/']],
  15: [['Home and furniture', '/vocabulary/home-and-furniture/'], ['The sound k', '/pronunciation/k/'], ['Possessive adjectives', '/grammar/possessive-adjectives/'], ['vouloir (Le Conjugueur)', 'https://leconjugueur.lefigaro.fr/conjugaison/verbe/vouloir.html']],
};
const lawlessDays: Record<number, number[]> = {
  1: [15, 16], 2: [17, 18, 19], 3: [20, 21], 4: [22, 23, 24], 5: [25, 26], 6: [27, 28], 7: [29, 30], 8: [31, 32, 33],
  9: [34, 35, 36], 10: [37, 38], 11: [39, 40, 41], 12: [42, 43, 44], 13: [45, 46, 47], 14: [48, 49, 50], 15: [51, 52, 53],
};
function lawlessTask(day: number, minutes: number): FrenchTask {
  const id = `${dayId(day)}-lawless`;
  const unitEntry = Object.entries(lawlessDays).find(([, days]) => days.includes(day));
  if (!unitEntry) return task(id, 'course', minutes, 'Lawless French: review your two weakest units', {
    resource: 'lawless-beginners',
    detail: 'Look at your notes and Anki leeches. Reopen the two units that felt hardest, redo their lessons, and write three example sentences for each grammar point.',
  });
  const unit = Number(unitEntry[0]);
  const days = unitEntry[1];
  const lessons = lawlessUnits[unit];
  const index = days.indexOf(day);
  // Spread the lessons evenly so no day is empty (4 lessons over 3 days → 1, 1, 2).
  const part = lessons.slice(Math.floor(index * lessons.length / days.length), Math.floor((index + 1) * lessons.length / days.length));
  return task(id, 'course', minutes, `Lawless French, unit ${unit}${days.length > 1 ? ` (part ${index + 1} of ${days.length})` : ''}: ${part.map(([label]) => label).join(', ')}`, {
    resource: 'lawless-beginners', url: `${LAW}/learn-french/checklist/unit-${String(unit).padStart(2, '0')}/`,
    detail: `${part.map(([label, path]) => link(label, path.startsWith('http') ? path : `${LAW}${path}`)).join(' · ')}. Read each lesson, play its audio, and say the examples aloud. Skip the quizzes: they need a paid Kwiziq account after ten a month.`,
  });
}

// Listening
const voisins = [
  ['A chaotic arrival', '20221010-%C3%A9pisode-1-les-voisins-du-12-bis-en-fran%C3%A7ais-anglais'], ['A mysterious delivery', '20221010-%C3%A9pisode-2-un-courrier-myst%C3%A9rieux'],
  ['Looking for Awa', '20221010-%C3%A9pisode-3-%C3%A0-la-recherche-d-awa'], ['On the metro', '20221010-%C3%A9pisode-4-dans-le-m%C3%A9tro'],
  ['At art school', '20221010-%C3%A9pisode-5-%C3%A0-l-%C3%A9cole-d-art'], ['At the Décibel', '20221010-%C3%A9pisode-6-au-d%C3%A9cibel'],
  ['The maid\'s room', '20221010-%C3%A9pisode-7-la-chambre-de-bonne'], ['Rosa\'s birthday', '20221010-%C3%A9pisode-8-anniversaire-de-rosa'],
  ['Diane volunteers', '20221010-%C3%A9pisode-9-diane-b%C3%A9n%C3%A9vole'], ['At the No Mad', '20221010-%C3%A9pisode-10-au-no-mad'],
  ['At the Forum des images', '20221010-%C3%A9pisode-11-au-forum-des-images'], ['Mark Constantin', '20221010-%C3%A9pisode-12-mark-constantin'],
  ['Awa', '20221010-%C3%A9pisode-13-awa'],
] as const;
const voisinsUrl = (slug: string) => `https://francaisfacile.rfi.fr/fr/podcasts/les-voisins-du-12-bis-en-fran%C3%A7ais-anglais/${slug}`;
const playlists = {
  fci: { resource: 'fci', title: 'French Comprehensible Input, A1 playlist', url: `${YT}PLXweyiR2fMMf-ZrjCNNKWoeq8L6tlSFUV`, size: 24,
    how: 'Watch without subtitles first: the drawings and gestures carry the meaning. Then watch again with French subtitles and pause to repeat three sentences.' },
  easy: { resource: 'easy-french', title: 'Easy French, A1 playlist', url: `${YT}PLnazreCxpqRlvlt5Pf4qn4bUoua5nU2Im`, size: 43,
    how: 'Watch once with French and English subtitles, then again with French only. Write down three phrases real people used and add them to Anki.' },
  alice: { resource: 'alice-ayel', title: 'Alice Ayel, "Marie et Médor à Paris"', url: `${YT}PLD0666ZhOzwg6J6LN8lNVvTcEy-j_dvUn`, size: 10,
    how: 'A story told in simple French. Watch without subtitles, guess what happened, then rewatch with subtitles to check.' },
  parlez: { resource: 'rfi-parlez-vi', title: 'RFI, Học tiếng Pháp với "Parlez-vous Paris?"', url: 'https://francaisfacile.rfi.fr/fr/podcasts/h%E1%BB%8Dc-ti%E1%BA%BFng-ph%C3%A1p-v%E1%BB%9Bi-parlez-vous-paris/', size: 20,
    how: 'A beginner series explained in Vietnamese. Listen once, then read the transcript and replay the French lines.' },
} as const;
type PlaylistKey = keyof typeof playlists;
const listenCycle = (day: number): PlaylistKey => day <= 28 ? (day % 2 ? 'fci' : 'parlez') : day <= 42 ? (day % 2 ? 'easy' : 'fci') : (day % 2 ? 'alice' : 'easy');
const played: Record<PlaylistKey, number> = { fci: 0, easy: 0, alice: 0, parlez: 1 }; // Parlez-vous Paris episode 1 is on day 14.

function listenTask(day: number, minutes: number): FrenchTask {
  const id = `${dayId(day)}-listen`;
  if (day <= 13) {
    const [title, slug] = voisins[day - 1];
    return task(id, 'listen', minutes, `RFI *Les voisins du 12 bis*, episode ${day}: ${title}`, {
      resource: 'rfi-voisins', url: voisinsUrl(slug),
      detail: 'About 8 minutes, explained in English. Listen once, then open the transcript on the page and replay the French lines out loud.',
    });
  }
  if (day === 14) return task(id, 'listen', minutes, 'RFI *Parlez-vous Paris?* in Vietnamese, episode 1', {
    resource: 'rfi-parlez-vi', url: playlists.parlez.url,
    detail: 'The same idea as *Les voisins du 12 bis*, explained in Vietnamese. Try it: if Vietnamese explanations help you more, use this series on its listening days.',
  });
  const key = listenCycle(day);
  const list = playlists[key];
  const number = (played[key] % list.size) + 1;
  played[key]++;
  return task(id, 'listen', minutes, `${list.title}: ${key === 'parlez' ? 'episode' : 'video'} ${number}`, { resource: list.resource, url: list.url, detail: list.how });
}

// Output: writing and solo speaking until week 6, then real people.
const themeByDay = (day: number) => {
  const half = pcHalfByDay.get(day);
  return half ? half.step.title.toLowerCase() : 'what you studied this week';
};
function outputTask(day: number, minutes: number): FrenchTask {
  const id = `${dayId(day)}-output`;
  const theme = themeByDay(day);
  const past = day >= 48 ? ' Now that you know the passé composé, use it for at least two sentences.' : '';
  if (day < 36) {
    if (day % 2 === 0) return task(id, 'write', minutes, `Write 4–6 sentences about: ${theme}`, {
      detail: `Use today's new words. Paste your sentences into **Coach → Correct my writing**, copy the corrected version into your notes, and read it aloud once.${past}`,
    });
    return task(id, 'speak', minutes, day >= 31 ? 'Coach role-play: *Introduce yourself to a new team*' : 'Shadow and record yourself', {
      detail: day >= 31
        ? 'Open **Coach → Role-play**, pick *Introduce yourself to a new team*, and answer out loud before you type each reply. Then say your 60-second introduction to your phone and listen back.'
        : 'Open the transcript of today\'s Première classe video or RFI episode. Read 6–8 lines aloud, record yourself on your phone, and compare with the original. Re-record the line that sounded worst.',
    });
  }
  if (day === 36) return task(id, 'speak', minutes, 'Set up Tandem and HelloTalk, and send your first voice messages', {
    resource: 'tandem',
    detail: 'Both are free. Say you speak Vietnamese and English and are learning French. Send three people a short voice message with your introduction. Expect some replies to take a day.',
  });
  switch ((day - 36) % 7) {
    case 0: case 4: return task(id, 'speak', minutes, 'Speak with a French speaker (Tandem or HelloTalk)', {
      resource: 'tandem', detail: `Fifteen minutes of voice messages or a short call. Offer English or Vietnamese practice in return. Prepare three questions about ${theme} before you start.`,
    });
    case 2: return task(id, 'speak', minutes, `Coach role-play: *${day < 46 ? 'Order at a café and pay' : 'Introduce yourself to a new team'}*`, {
      detail: 'Open **Coach → Role-play**. Say each reply out loud first, then type it. Type "stop" at the end and copy the five useful phrases into Anki.',
    });
    case 5: return task(id, 'speak', minutes, 'Voice practice: paste the *Conversation partner* prompt into ChatGPT or Gemini', {
      detail: 'The prompt is under **Coach → Voice practice prompts**. Switch to voice mode and talk for 15 minutes about your day and your work.',
    });
    case 6: return task(id, 'write', minutes, 'Write your week in 60–80 words', {
      detail: `What you did, what you learned, what was hard. Correct it with **Coach → Correct my writing** and send the corrected version to an exchange partner.${past}`,
    });
    default: return task(id, 'write', minutes, `Write 4–6 sentences about: ${theme}`, {
      detail: `Use today's new words, correct them with **Coach → Correct my writing**, and read the corrected version aloud.${past}`,
    });
  }
}

function ankiTask(day: number): FrenchTask {
  const id = `${dayId(day)}-anki`;
  if (day === 1) return task(id, 'anki', 20, 'Set up Anki and the three decks', {
    resource: 'anki', url: 'https://ankiweb.net/shared/info/893324022',
    detail: `Install Anki on your computer and AnkiDroid on Android (free; on iPhone, review at ankiweb.net instead of buying the app). Import the ${link('5000-word deck', 'https://ankiweb.net/shared/info/893324022')}, the ${link('Tatoeba sentence deck', 'https://ankiweb.net/shared/info/1373615545')} and the ${link('38 sounds deck', 'https://ankiweb.net/shared/info/1366502789')}. Set the 5000-word deck to 10 new cards a day and the sentence deck to 0 for now. Then do your first 10 cards.`,
  });
  if (day <= 14) return task(id, 'anki', 20, 'Anki: all reviews, then 10 new words and the sounds deck', {
    resource: 'anki', detail: 'Say every word aloud before you flip the card. If the audio sounds odd, check the word on Forvo.',
  });
  if (day === 15) return task(id, 'anki', 20, 'Anki: go to 15 new words a day and start the sentence deck', {
    resource: 'anki', detail: 'Set the 5000-word deck to 15 new cards and the Tatoeba deck to 5. From today, every noun you add yourself goes in with its article: *la réunion*, not *réunion*.',
  });
  return task(id, 'anki', 20, 'Anki: all reviews, 15 new words, 5 new sentences, and your corrections', {
    resource: 'anki', detail: 'Reviews come first. If they take more than 20 minutes, add fewer new cards for a few days, but never skip reviews. Then turn each correction you got since yesterday, from the coach or a partner, into a card: your sentence on the front, the corrected one on the back. Mistakes you review stop coming back.',
  });
}

const soundsTasks: Record<number, FrenchTask | 'lesson'> = {
  1: task('d01-sounds', 'sounds', 30, 'Lawless French: the alphabet and the accents', {
    resource: 'lawless-pronunciation', url: `${LAW}/pronunciation/alphabet/`,
    detail: `${link('Alphabet', `${LAW}/pronunciation/alphabet/`)} · ${link('Accents', `${LAW}/pronunciation/accents/`)}. Spell your name, your city and "Capgemini" aloud with the French alphabet until you can do it without looking.`,
  }),
  2: 'lesson',
  3: task('d03-sounds', 'sounds', 30, 'Lawless French: vowels, the sounds i and u', {
    resource: 'lawless-pronunciation', url: `${LAW}/pronunciation/vowels-for-beginners/`,
    detail: `${link('Vowels for beginners', `${LAW}/pronunciation/vowels-for-beginners/`)} · ${link('The sound i', `${LAW}/pronunciation/i/`)} · ${link('The sound u', `${LAW}/pronunciation/u/`)}. Then search *tu*, *tout*, *rue* and *roue* on YouGlish and repeat each five times.`,
  }),
  4: 'lesson',
  5: task('d05-sounds', 'sounds', 30, 'Lawless French: nasal vowels and the unstable e', {
    resource: 'lawless-pronunciation', url: `${LAW}/pronunciation/nasal-vowels/`,
    detail: `${link('Nasal vowels', `${LAW}/pronunciation/nasal-vowels/`)} · ${link('The unstable e', `${LAW}/pronunciation/e-instable/`)}. Say *vent, vont, vin* ten times, slowly, without closing your mouth at the end.`,
  }),
  6: 'lesson',
  7: task('d07-sounds', 'sounds', 30, 'Lawless French: the R, the h and silent letters', {
    resource: 'lawless-pronunciation', url: `${LAW}/pronunciation/r/`,
    detail: `${link('The French R', `${LAW}/pronunciation/r/`)} · ${link('h muet', `${LAW}/pronunciation/h-muet/`)} · ${link('h aspiré', `${LAW}/pronunciation/h-aspire/`)} · ${link('Silent letters', `${LAW}/pronunciation/silent-letters/`)}. Practice *Paris, rue, travail, merci* until the R comes from the back of your throat.`,
  }),
  8: 'lesson',
  9: task('d09-sounds', 'sounds', 30, 'Lawless French: liaison, enchaînement and elision', {
    resource: 'lawless-pronunciation', url: `${LAW}/pronunciation/required-liaisons/`,
    detail: `${link('Required liaisons', `${LAW}/pronunciation/required-liaisons/`)} · ${link('Enchaînement', `${LAW}/pronunciation/enchainement/`)} · ${link('Elision', `${LAW}/pronunciation/elision/`)}. Read *les amis, vous avez, il arrive, j'habite* aloud and check them on YouGlish.`,
  }),
  10: task('d10-sounds', 'sounds', 30, 'Shadow one RFI episode, line by line', {
    resource: 'rfi-voisins', url: voisinsUrl(voisins[0][1]),
    detail: 'Open the transcript of episode 1. Play one line, pause, and repeat it with the same rhythm and melody. Do the whole episode, then record yourself reading five lines and compare.',
  }),
  11: task('d11-sounds', 'sounds', 30, 'Lawless French: consonants, gn and s', {
    resource: 'lawless-pronunciation', url: `${LAW}/pronunciation/consonants-for-beginners/`,
    detail: `${link('Consonants for beginners', `${LAW}/pronunciation/consonants-for-beginners/`)} · ${link('gn', `${LAW}/pronunciation/gn/`)} · ${link('The letter s', `${LAW}/pronunciation/s/`)}. Then say *Allemagne, campagne, poisson, poison* and check them on Forvo.`,
  }),
  12: task('d12-sounds', 'sounds', 30, 'Minimal pairs on YouGlish: the sounds you mix up', {
    resource: 'youglish', url: 'https://youglish.com/french',
    detail: 'Pick the five pairs that still trip you up (for example *tu/tout, deux/de, vent/vin, bon/bonne, les/l\'est*). Search each word, listen to three speakers, and repeat. Finish the 38 sounds deck in Anki.',
  }),
  13: task('d13-sounds', 'sounds', 30, 'Record yourself reading a Première classe transcript', {
    resource: 'tv5-premiere-classe', url: `${TV5}/premiere-classe/les-salutations`,
    detail: 'Choose a module 1 video, read its transcript aloud, and record it. Play the video and your recording back to back. Note three differences and fix them in a second recording.',
  }),
};
const soundLessonByDay: Record<number, [string, string]> = {
  2: ['fr-sounds-vowels', 'French vowels that English and Vietnamese don\'t have'],
  4: ['fr-sounds-nasals', 'Nasal vowels: no n at the end'],
  6: ['fr-sounds-r-silent', 'The French r and the letters you don\'t say'],
  8: ['fr-sounds-rhythm', 'Rhythm, linking and melody'],
};
const a1LessonByDay: Record<number, [string, string]> = {
  15: ['fr-gender-articles', 'Every noun has a gender: articles and how to remember them'],
  17: ['fr-verbs-system', 'Verbs as a system: pronouns, être, avoir, aller, faire and -er verbs'],
  20: ['fr-cognates', 'Words you already know, and the ones that lie'],
  24: ['fr-negation-questions', 'Saying no and asking questions'],
  30: ['fr-self-intro', 'Introduce yourself at work'],
  47: ['fr-passe-compose', 'Talking about what you did: the passé composé'],
};
const lessonTask = ([id, title]: [string, string], minutes: number) => task(id, 'lesson', minutes, title, { lessonId: id,
  detail: 'Read it through, do the worked example out loud, then answer the three checks before opening the answers.' });

const focus: Record<number, string> = {
  1: 'Set up Anki, learn the French alphabet and accents, and do your first Première classe series.',
  2: 'The French vowels your mouth has never made, and the silent e in module 1.',
  3: 'Practice the new vowels with Lawless and YouGlish, and introduce yourself with être and s\'appeler.',
  4: 'Nasal vowels, the sound that most gives away a beginner, and the alphabet in Première classe.',
  5: 'Drill nasal vowels, then talk about your family with mon, ma, mes.',
  6: 'The French r and the letters you don\'t say, then sounds and spellings.',
  7: 'R, h and silent letters with Lawless, and saying where you are from.',
  8: 'Rhythm, liaison and intonation: why French sounds like one long word.',
  9: 'Liaison, enchaînement and elision in practice, and talking about hobbies with aimer.',
  10: 'Shadow a whole RFI episode, and stress on the last syllable.',
  11: 'Consonants, gn and s, and suggesting an outing with est-ce que.',
  12: 'Fix the sound pairs you still mix up, and questions that rise at the end.',
  13: 'Record yourself and compare with a native speaker, and order at a café.',
  14: 'Trial check: rate yourself, ask Chi two questions, and decide whether to step up to 2 hours a day.',
  15: 'From today, 2 hours a day. Gender and articles, and the first Lawless unit.',
  17: 'Verbs as a system, the backbone of everything you will say.',
  20: 'Cognates and false friends: thousands of words you already know, and the ones that lie.',
  24: 'Negation and the three ways to ask a question.',
  30: 'Your self-introduction at work: write it, say it, record it.',
  36: 'Week 6: you start speaking with real people. Set up Tandem and HelloTalk.',
  47: 'The passé composé: saying what you did yesterday at work.',
  55: 'End of A1: sit an official DELF A1 sample under exam timing, your first objective check.',
  56: 'The DELF A1 speaking part, the can-do checkpoint, and a last review before A2.',
};

const dayId = (day: number) => `d${String(day).padStart(2, '0')}`;
const lessonDays = new Set([...Object.keys(a1LessonByDay).map(Number)]);
const pcDays = [...Array.from({ length: 14 }, (_, i) => i + 1), ...Array.from({ length: 42 }, (_, i) => i + 15).filter(day => !lessonDays.has(day))];
const pcHalfByDay = new Map(pcDays.map((day, i) => [day, pcHalves[i]] as const).filter(([, half]) => half));

function pcOrReview(day: number, minutes: number): FrenchTask {
  const half = pcHalfByDay.get(day);
  if (half) return pcTask(`${dayId(day)}-course`, half, minutes);
  return task(`${dayId(day)}-course`, 'course', minutes, 'Première classe: redo the series you scored lowest on', {
    resource: 'tv5-premiere-classe', url: 'https://apprendre.tv5monde.com/fr/exercices/premiere-classe',
    detail: 'With a free account the site shows your scores. Without one, use your notes: redo the four series that felt hardest in modules 4–6, transcript off.',
  });
}

function buildDay(day: number): PlanUnit {
  const id = dayId(day);
  const phase: PhaseId = day <= 14 ? 'trial' : 'a1';
  const tasks: FrenchTask[] = [ankiTask(day)];
  if (phase === 'trial') {
    if (day === 14) {
      tasks.push(task('d14-checkpoint', 'checkpoint', 20, 'Trial checkpoint: rate yourself', { checkpointId: 'cd-trial',
        detail: 'Rate each statement honestly. "With help" is fine at this stage.' }));
      tasks.push(task('d14-decide', 'admin', 10, 'Ask Chi two questions, then decide on 2 hours a day', {
        detail: 'Which stacks or teams do French-speaking hires usually land in? What French level gets someone hired: spoken B1 in an interview, or B2 or a DELF certificate? If the answers still point to French and the trial felt sustainable, day 15 starts the 2-hour days.' }));
    } else {
      const sounds = soundsTasks[day];
      tasks.push(sounds === 'lesson' ? lessonTask(soundLessonByDay[day], 30) : sounds);
    }
    tasks.push(pcOrReview(day, 25), listenTask(day, 15));
  } else if (lessonDays.has(day)) {
    tasks.push(lessonTask(a1LessonByDay[day], 40), lawlessTask(day, 20), listenTask(day, 20), outputTask(day, 20));
  } else if (day === 55) {
    tasks.push(task('d55-mock', 'mock', 80, 'Sit the official DELF A1 sample: listening, reading and writing', { mockId: 'mock-a1',
      detail: 'One sitting with a timer: listening about 20 minutes (play each recording twice, as in the exam), reading 30 minutes, writing 30 minutes. No dictionary, no pausing. The papers and audio are in **Mock exams**.' }));
    tasks.push(task('d55-mark', 'admin', 20, 'Mark your DELF A1 sample and log the scores', {
      detail: 'Score listening and reading with the marking key, and writing with the grid (be strict). Log the three scores in **Mock exams**; add speaking tomorrow. A low skill is not a failure: it tells you what to push in the A2 weeks.' }));
  } else if (day === 56) {
    tasks.push(task('d56-checkpoint', 'checkpoint', 30, 'End-of-A1 checkpoint: rate yourself', { checkpointId: 'cd-a1',
      detail: 'Rate each statement next to your mock score. Anything at "Not yet" goes into your notes for the A2 weeks. Then mark any day in this phase that ran long or lost you, and copy your marks for Claude.' }));
    tasks.push(task('d56-speak', 'speak', 20, 'DELF A1 speaking: the three parts of the sample', {
      detail: 'Prepare for 10 minutes with the speaking candidate paper in **Mock exams**, then do the guided interview, the information exchange and the role-play with an exchange partner or **Coach → Role-play** (*Order at a café and pay*). Score it with the speaking grid and add it to your DELF A1 result.' }));
    tasks.push(pcOrReview(day, 30), listenTask(day, 20));
  } else {
    tasks.push(pcOrReview(day, 30), lawlessTask(day, 25), listenTask(day, 25), outputTask(day, 20));
  }
  const half = pcHalfByDay.get(day);
  return {
    id, kind: 'day', phase, startDay: day, length: 1, tasks,
    focus: focus[day] ?? (half ? `Première classe module ${half.m + 1} (${half.module.title.toLowerCase()}): ${half.step.title.toLowerCase()}, with Lawless French alongside.` : 'Consolidate this week\'s units, then listen and speak.'),
  };
}

export const trialA1Units: PlanUnit[] = Array.from({ length: 56 }, (_, i) => buildDay(i + 1));
