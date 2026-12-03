import type { FrenchTask, PhaseId, PlanUnit, TaskKind } from './types';
import type { ConceptId } from './syllabus';

/**
 * Days 1–56: the trial (90 minutes) and A1 (120 minutes), written day by day.
 * Every page was opened and measured on 2026-12-03: TV5MONDE series and exercise counts, Lawless sections,
 * word counts and audio, RFI episode lengths and transcripts, and every YouTube video's length.
 * Each task states its scope (the upper bound), what to skip, and a done-when check.
 */

const TV5 = 'https://apprendre.tv5monde.com/fr/exercices';
const LAW = 'https://www.lawlessfrench.com';
const YT = 'https://www.youtube.com/watch?v=';

type Extra = Omit<Partial<FrenchTask>, 'id' | 'kind' | 'minutes' | 'title' | 'doneWhen'>;
const task = (id: string, kind: TaskKind, minutes: number, title: string, doneWhen: string, extra: Extra = {}): FrenchTask =>
  ({ id, kind, minutes, title, doneWhen, ...extra });
const link = (label: string, url: string) => `[${label}](${url})`;
const list = (items: string[]) => items.map(item => `- ${item}`).join('\n');

// ─── TV5MONDE Première classe ────────────────────────────────────────────────────────────────────────
// Each step has four series (vocabulary, grammar, pronunciation, culture) of 4–6 short exercises, each
// with a video and a Transcription button. A day does half a step: two series.
type Series = { slug: string; label: string; exercises: number; teaches: ConceptId[] };
type Step = {
  anchor: number; title: string; series: [Series, Series, Series, Series];
  /** What each half relies on, beyond what the series themselves teach. */
  usesA?: ConceptId[]; usesB?: ConceptId[];
  /** Something on the page that is not taught yet, and when it is. */
  notYetA?: string;
  /** The writing prompt that reuses this step, and what it relies on. */
  write: string; writeUses: ConceptId[];
};
type Module = { title: string; url: string; steps: Step[] };
const ser = (slug: string, label: string, exercises: number, ...teaches: ConceptId[]): Series => ({ slug, label, exercises, teaches });

const pcModules: Module[] = [
  { title: 'Greetings', url: `${TV5}/premiere-classe/les-salutations`, steps: [
    { anchor: 539, title: 'Giving your personal details', series: [
      ser('vocabulaire-letat-civil', 'Vocabulary: personal details', 4, 'personal-details'),
      ser('grammaire-les-questions-pour-faire-connaissance', 'Grammar: getting-to-know-you questions', 4, 'questions-basic'),
      ser('prononciation-le-e-final-non-prononce', 'Pronunciation: the silent final e', 4, 'r-silent'),
      ser('cultures-tu-ou-vous', 'Culture: tu or vous?', 4, 'tu-vous')],
      notYetA: 'The ages in the dialogues (*24 ans*, *26 ans*): numbers come on day 3. Today, catch only the question *Quel âge avez-vous ?* and the word *ans* "years".',
      write: 'Your own identity card in five sentences: name, age, nationality, city, workplace.', writeUses: ['personal-details', 'numbers-0-69'] },
    { anchor: 538, title: 'Introducing yourself', series: [
      ser('vocabulaire-les-professions', 'Vocabulary: jobs', 5, 'jobs'),
      ser('grammaire-le-verbe-etre-et-le-verbe-sappeler-au-present', 'Grammar: être and s\'appeler', 4, 'etre', 'sappeler'),
      ser('prononciation-les-lettres-de-lalphabet', 'Pronunciation: the alphabet', 4, 'alphabet'),
      ser('cultures-donner-son-nom-et-son-prenom-dans-le-bon-ordre', 'Culture: first name and surname order', 4)],
      write: 'Introduce yourself and two people you know: name and job, with être and s\'appeler.', writeUses: ['etre', 'sappeler', 'jobs'] },
    { anchor: 540, title: 'Talking about the people close to you', series: [
      ser('vocabulaire-la-famille', 'Vocabulary: family', 5, 'family'),
      ser('grammaire-les-possessifs-mon-ma-mes-etc', 'Grammar: mon, ma, mes', 5, 'possessives'),
      ser('prononciation-la-relation-son-graphie-i-e', 'Pronunciation: sounds and spellings', 5, 'vowels-oral'),
      ser('cultures-saluer-quelquun', 'Culture: greeting someone', 4, 'greetings')],
      write: 'Present three people in your family with mon, ma, mes: name, age, job.', writeUses: ['family', 'possessives', 'numbers-0-69'] },
    { anchor: 541, title: 'Saying where you are from', series: [
      ser('vocabulaire-les-nationalites', 'Vocabulary: nationalities', 4, 'nationalities'),
      ser('grammaire-au-en-aux-nom-de-ville-ou-de-pays', 'Grammar: au, en, aux with places', 4, 'places-au-en'),
      ser('prononciation-la-nationalite-au-masculin-et-au-feminin', 'Pronunciation: masculine and feminine nationalities', 4, 'adjectives'),
      ser('cultures-nationalites-et-professions-masculin-et-feminin', 'Culture: masculine and feminine job titles', 4)],
      write: 'Where you and three friends come from and live, with à, au and en.', writeUses: ['nationalities', 'places-au-en'] },
  ] },
  { title: 'Free time', url: `${TV5}/premiere-classe/les-loisirs`, steps: [
    { anchor: 542, title: 'Talking about your activities', series: [
      ser('vocabulaire-les-loisirs', 'Vocabulary: hobbies', 4, 'hobbies'),
      ser('grammaire-le-verbe-aimer-au-present', 'Grammar: aimer', 4, 'aimer-infinitive'),
      ser('prononciation-laccentuation-de-la-derniere-syllabe', 'Pronunciation: stress on the last syllable', 4, 'intonation'),
      ser('cultures-les-habitudes-dans-les-lieux-publics', 'Culture: habits in public places', 4)],
      write: 'Five things you like doing and one you don\'t, with aimer + infinitive.', writeUses: ['hobbies', 'aimer-infinitive'] },
    { anchor: 543, title: 'Suggesting an outing', series: [
      ser('vocabulaire-les-sorties', 'Vocabulary: going out', 4, 'hobbies'),
      ser('grammaire-proposer-avec-est-ce-que-et-avec-lintonation', 'Grammar: suggesting with est-ce que and intonation', 4, 'est-ce-que'),
      ser('prononciation-monter-la-voix-dans-une-question-0', 'Pronunciation: rising voice in questions', 4, 'intonation'),
      ser('cultures-proposer-une-sortie', 'Culture: suggesting an outing', 4)],
      usesA: ['numbers-0-69'],
      write: 'Three short messages suggesting an outing: one with est-ce que, two with rising intonation.', writeUses: ['est-ce-que', 'hobbies'] },
    { anchor: 544, title: 'Ordering at a café', series: [
      ser('vocabulaire-les-commandes-au-cafe-au-restaurant', 'Vocabulary: ordering', 4, 'cafe'),
      ser('grammaire-le-futur-proche', 'Grammar: the near future', 4, 'futur-proche'),
      ser('prononciation-le-e-interdit', 'Pronunciation: the e you must not drop', 4, 'r-silent'),
      ser('cultures-les-cafes-les-restaurants', 'Culture: cafés and restaurants', 4)],
      write: 'Your café order, then your plans for tonight with je vais + infinitive.', writeUses: ['cafe', 'futur-proche'] },
    { anchor: 545, title: 'Finding out about an event', series: [
      ser('vocabulaire-les-mois-les-jours-etc', 'Vocabulary: days and months', 4, 'days-months'),
      ser('grammaire-dire-le-temps-quil-fait', 'Grammar: the weather', 5, 'weather'),
      ser('prononciation-la-derniere-syllabe-et-les-numeros-de-telephone', 'Pronunciation: phone numbers', 5, 'phone-numbers'),
      ser('cultures-sadresser-un-inconnu', 'Culture: speaking to a stranger', 4)],
      usesA: ['numbers-0-69'], usesB: ['numbers-70-up'],
      write: 'An event this month: what, which day and date, and the weather forecast.', writeUses: ['days-months', 'weather', 'numbers-0-69'] },
  ] },
  { title: 'Housing', url: `${TV5}/premiere-classe/le-logement`, steps: [
    { anchor: 546, title: 'Describing a home', series: [
      ser('vocabulaire-les-pieces-du-logement', 'Vocabulary: rooms', 4, 'home'),
      ser('grammaire-laccord-et-la-place-des-adjectifs', 'Grammar: adjective agreement and position', 5, 'adjectives'),
      ser('prononciation-la-consonne-finale-souvent-non-prononcee', 'Pronunciation: silent final consonants', 6, 'r-silent'),
      ser('cultures-limportance-de-la-maison', 'Culture: what home means', 4)],
      write: 'Describe your home: its rooms, with three adjectives that agree.', writeUses: ['home', 'adjectives'] },
    { anchor: 547, title: 'Saying what is wrong', series: [
      ser('vocabulaire-les-objets-dans-un-logement', 'Vocabulary: things at home', 4, 'home'),
      ser('grammaire-beaucoup-trop-tres', 'Grammar: beaucoup, trop, très', 5, 'quantity-words'),
      ser('prononciation-lenchainement-consonantique', 'Pronunciation: linking consonants', 4, 'liaison'),
      ser('cultures-lacces-au-logement', 'Culture: finding a place to live', 4)],
      write: 'Three problems with a flat you visited, with trop, très and beaucoup de.', writeUses: ['home', 'quantity-words'] },
    { anchor: 548, title: 'Meeting your neighbors', series: [
      ser('vocabulaire-le-quartier', 'Vocabulary: the neighborhood', 4, 'neighborhood'),
      ser('grammaire-les-verbes-aller-et-venir', 'Grammar: aller and venir', 5, 'aller', 'venir'),
      ser('prononciation-les-gestes-avec-les-groupes-de-mots', 'Pronunciation: word groups', 5, 'intonation'),
      ser('cultures-engager-la-conversation', 'Culture: starting a conversation', 4)],
      write: 'Your neighborhood: what is there, where you go, where you come from, with aller and venir.', writeUses: ['neighborhood', 'aller', 'venir'] },
    { anchor: 549, title: 'Inviting someone home', series: [
      ser('vocabulaire-les-meubles-et-les-couleurs', 'Vocabulary: furniture and colors', 4, 'home', 'clothing'),
      ser('grammaire-les-pronoms-toniques-moi-toi-et-la-preposition-chez', 'Grammar: moi, toi and chez', 4, 'stressed-pronouns'),
      ser('prononciation-lintonation-dans-la-phrase-qui-continue', 'Pronunciation: intonation mid-sentence', 4, 'intonation'),
      ser('cultures-inviter-quelquun', 'Culture: inviting someone', 4)],
      write: 'An invitation to your place: chez moi, the day and the time.', writeUses: ['stressed-pronouns', 'days-months', 'time'] },
  ] },
  { title: 'Meals', url: `${TV5}/premiere-classe/les-repas`, steps: [
    { anchor: 550, title: 'Food shopping', series: [
      ser('vocabulaire-les-aliments', 'Vocabulary: food', 5, 'food'),
      ser('grammaire-pluriel-des-noms-et-articles-indefinis-un-une-des', 'Grammar: plurals and un, une, des', 4, 'plurals', 'indefinite-article'),
      ser('prononciation-la-liaison', 'Pronunciation: liaison', 4, 'liaison'),
      ser('cultures-les-habitudes-alimentaires', 'Culture: eating habits', 4)],
      write: 'Your shopping list as sentences: eight items with un, une, des.', writeUses: ['food', 'indefinite-article', 'plurals'] },
    { anchor: 551, title: 'Prices and weights', series: [
      ser('vocabulaire-les-nombres', 'Vocabulary: numbers', 4, 'numbers-70-up'),
      ser('grammaire-linterrogation-avec-combien-et-les-demonstratifs', 'Grammar: combien and ce, cette, ces', 5, 'combien', 'demonstratives'),
      ser('prononciation-lintonation-avec-le-mot-interrogatif', 'Pronunciation: intonation with question words', 5, 'intonation'),
      ser('cultures-lhoraire-et-la-duree-des-repas', 'Culture: mealtimes', 5)],
      usesA: ['numbers-0-69', 'numbers-70-up'],
      write: 'Ask and give the price of four things at a market, with combien and ce, cette, ces.', writeUses: ['combien', 'demonstratives', 'numbers-70-up'] },
    { anchor: 552, title: 'Cooking', series: [
      ser('vocabulaire-dans-la-cuisine', 'Vocabulary: the kitchen', 4, 'food'),
      ser('grammaire-les-verbes-linfinitif', 'Grammar: verbs in the infinitive', 4, 'aimer-infinitive'),
      ser('prononciation-lenchainement-vocalique', 'Pronunciation: linking vowels', 5, 'liaison'),
      ser('cultures-la-maniere-de-manger', 'Culture: how people eat', 4)],
      write: 'A dish you cook, in five steps with infinitives, like a recipe.', writeUses: ['food', 'aimer-infinitive'] },
    { anchor: 553, title: 'Sharing a meal', series: [
      ser('vocabulaire-table', 'Vocabulary: at the table', 4, 'food'),
      ser('grammaire-le-verbe-avoir-au-present-et-il-y', 'Grammar: avoir and il y a', 4, 'avoir', 'il-y-a'),
      ser('prononciation-le-son-o', 'Pronunciation: the o sounds', 6, 'vowels-oral'),
      ser('cultures-les-usages-pendant-les-repas', 'Culture: table manners', 4)],
      write: 'What there is in your fridge (il y a) and what you have for dinner (avoir).', writeUses: ['il-y-a', 'avoir', 'food'] },
  ] },
  // The module's own address returns 404; its catalog page works and has the same steps.
  { title: 'Work', url: 'https://apprendre.tv5monde.com/fr/taxonomy/term/536', steps: [
    { anchor: 554, title: 'Talking about your job', series: [
      ser('vocabulaire-au-bureau', 'Vocabulary: at the office', 4, 'office'),
      ser('grammaire-les-verbes-pouvoir-devoir-et-vouloir-au-present', 'Grammar: pouvoir, devoir, vouloir', 5, 'modals'),
      ser('prononciation-lintonation-dans-la-phrase', 'Pronunciation: sentence intonation', 4, 'intonation'),
      ser('cultures-la-place-des-femmes-dans-le-monde-du-travail', 'Culture: women at work', 4)],
      write: 'Your job: two things you can do, two you must do and one you want to do.', writeUses: ['office', 'modals'] },
    { anchor: 555, title: 'Getting to work', series: [
      ser('vocabulaire-les-moyens-de-transport-et-les-directions', 'Vocabulary: transport and directions', 4, 'transport', 'neighborhood'),
      ser('grammaire-les-prepositions-de-lieu', 'Grammar: prepositions of place', 4, 'prepositions-place'),
      ser('prononciation-lelision-et-leffacement-0', 'Pronunciation: elision and dropped sounds', 5, 'liaison'),
      ser('cultures-la-ponctualite', 'Culture: punctuality', 4)],
      write: 'How you get to work: transport, directions, and where your desk is (prepositions of place).', writeUses: ['transport', 'prepositions-place'] },
    { anchor: 556, title: 'Working conditions', series: [
      ser('vocabulaire-les-conditions-de-travail', 'Vocabulary: working conditions', 4, 'office'),
      ser('grammaire-le-verbe-faire', 'Grammar: faire', 4, 'faire'),
      ser('prononciation-le-son-o-eu', 'Pronunciation: o and eu', 5, 'vowels-oral'),
      ser('cultures-le-temps-de-travail-et-les-conges', 'Culture: working hours and leave', 4)],
      write: 'Your working week: hours, what you do (faire), and your days off.', writeUses: ['office', 'faire', 'time'] },
    { anchor: 557, title: 'Hello and goodbye at work', series: [
      ser('vocabulaire-saluer-et-prendre-conge', 'Vocabulary: hello and goodbye', 4, 'greetings'),
      ser('grammaire-limperatif', 'Grammar: the imperative', 5, 'imperative'),
      ser('prononciation-le-son-z-j', 'Pronunciation: z and j', 6, 'consonants'),
      ser('cultures-au-telephone', 'Culture: on the phone', 4)],
      write: 'Five instructions for a new colleague on their first day, in the imperative.', writeUses: ['imperative', 'office'] },
  ] },
  { title: 'Health', url: `${TV5}/premiere-classe/la-sante`, steps: [
    { anchor: 558, title: 'Health and mood', series: [
      ser('vocabulaire-dans-la-salle-de-bain', 'Vocabulary: the bathroom', 4, 'daily-routine'),
      ser('grammaire-la-negation', 'Grammar: negation', 4, 'negation'),
      ser('prononciation-le-son', 'Pronunciation: the nasal sound in "an"', 5, 'vowels-nasal'),
      ser('cultures-avec-qui-parler-de-ses-problemes-de-sante-et-de-son-intimite', 'Culture: who to talk to about health', 4)],
      write: 'Your morning routine, and two things you never do in the morning.', writeUses: ['daily-routine', 'pronominal-verbs', 'negation'] },
    { anchor: 559, title: 'Booking a doctor', series: [
      ser('vocabulaire-les-consultations-chez-le-medecin', 'Vocabulary: at the doctor', 4, 'body-health'),
      ser('grammaire-dire-lheure', 'Grammar: telling the time', 4, 'time'),
      ser('prononciation-les-sons-p-v-et-b', 'Pronunciation: p, v and b', 5, 'consonants'),
      ser('cultures-securite-sociale-et-assurance-maladie', 'Culture: health insurance', 4)],
      usesA: ['numbers-0-69'],
      write: 'Book a doctor by message: what is wrong, which day, which time.', writeUses: ['body-health', 'time', 'days-months'] },
    { anchor: 560, title: 'Saying where it hurts', series: [
      ser('vocabulaire-les-parties-du-corps', 'Vocabulary: the body', 4, 'body-health'),
      ser('grammaire-avoir-mal', 'Grammar: avoir mal', 4, 'avoir-mal'),
      ser('prononciation-les-sons-u-et-y-ou-et-u', 'Pronunciation: ou and u', 5, 'vowels-oral'),
      ser('cultures-les-vaccins-et-la-perception-de-la-douleur', 'Culture: vaccines and pain', 4)],
      write: 'Tell a doctor where it hurts and since when, with avoir mal à.', writeUses: ['avoir-mal', 'body-health'] },
    { anchor: 561, title: 'Getting treatment', series: [
      ser('vocabulaire-la-pharmacie', 'Vocabulary: the pharmacy', 4, 'body-health'),
      ser('grammaire-il-faut-infinitif', 'Grammar: il faut + infinitive', 4, 'il-faut'),
      ser('prononciation-le-h-francais', 'Pronunciation: the French h', 4, 'h-muet-aspire'),
      ser('cultures-tabac-ou-anti-tabac', 'Culture: smoking', 4)],
      write: 'Advice for a friend with a cold: four sentences with il faut.', writeUses: ['il-faut', 'body-health'] },
  ] },
];
const seriesUrl = (slug: string) => `${TV5}/a1-debutant/${slug}`;

/** Halves in order: module 1 step 1 first half, second half, step 2 first half, … */
const pcHalves = pcModules.flatMap((module, m) => module.steps.flatMap((step, s) => [0, 1].map(half => ({ module, m, step, s, half }))));
type Half = typeof pcHalves[number];
const halfSeries = (half: Half): [Series, Series] => half.half === 0 ? [half.step.series[0], half.step.series[1]] : [half.step.series[2], half.step.series[3]];

function pcTask(id: string, half: Half, minutes: number): FrenchTask {
  const [a, b] = halfSeries(half);
  const first = half.half === 0;
  const part = first ? 'vocabulary and grammar' : 'pronunciation and culture';
  const count = a.exercises + b.exercises;
  return task(id, 'course', minutes, `Première classe, module ${half.m + 1} step ${half.s + 1} (${part}): *${half.step.title}*`,
    first ? `All ${count} exercises submitted once, and five words from today in Anki with their article.` : `All ${count} exercises submitted once, and every pronunciation answer said aloud.`, {
      resource: 'tv5-premiere-classe', url: `${half.module.url}#ssmodule${half.step.anchor}`,
      detail: 'Do each exercise once without help. Then click **Transcription** under the video and replay it once, reading along.',
      scope: list([
        `${link(a.label, seriesUrl(a.slug))}: all ${a.exercises} exercises.`,
        `${link(b.label, seriesUrl(b.slug))}: all ${b.exercises} exercises.`,
        first ? 'Anki: the five words you would actually say about your own life, nouns with *le* or *la*. No more than five.' : 'Say each pronunciation answer aloud before you click it.',
      ]),
      skip: [
        'Redoing an exercise for a better score: one attempt each.',
        '*Traduire la transcription* until after your first attempt.',
        first ? half.step.notYetA : 'Adding culture words to Anki.',
      ].filter(Boolean).join(' '),
      teaches: [...new Set([...a.teaches, ...b.teaches])],
      uses: first ? half.step.usesA : half.step.usesB,
    });
}

// ─── Lawless French ──────────────────────────────────────────────────────────────────────────────────
// Each page has a scope from its measured sections. `check` becomes the done-when.
type Page = { label: string; path: string; scope: string; skip?: string; check: string; teaches?: ConceptId[]; uses?: ConceptId[] };
const P = (label: string, path: string, scope: string, check: string, more: Omit<Page, 'label' | 'path' | 'scope' | 'check'> = {}): Page =>
  ({ label, path, scope, check, ...more });
const lawUrl = (path: string) => path.startsWith('http') ? path : `${LAW}${path}`;

const pages = {
  // Sounds (trial)
  alphabet: P('Alphabet', '/pronunciation/alphabet/', 'All 26 letters: play each of the 27 clips and say the letter after the speaker.', 'spell your name and *Capgemini* aloud without looking',
    { skip: 'The link lists under the table.', teaches: ['alphabet'] }),
  accents: P('Accents', '/pronunciation/accents/', 'The five accent sections, *accent aigu* to *cédille* (about 180 words): what each mark changes, and how you say it when spelling, for example *e accent aigu*.', 'name the five accents and say which ones change how an e sounds',
    { skip: '"Spelling with accents" (how to type them on a keyboard): come back when you need to type French.', teaches: ['accents'], uses: ['alphabet'] }),
  i: P('The sound i', '/pronunciation/i/', 'The whole page and its 9 clips.', 'say *si, vie, ville* with spread lips and no glide', { teaches: ['vowels-oral'] }),
  u: P('The sound u', '/pronunciation/u/', 'The whole page and its 10 clips.', 'hear *tu, rue, vu* apart from *tout, roue, vous*, and say both sets', { teaches: ['vowels-oral'] }),
  nasals: P('Nasal vowels', '/pronunciation/nasal-vowels/', '"Characteristics", "Recognizing nasal vowels" and "Spelling nasal vowels", with all 11 clips.', 'read *vent, vont, vin, un* aloud with no n at the end',
    { teaches: ['vowels-nasal'] }),
  r: P('The French R', '/pronunciation/r/', 'The whole page and its 9 clips.', 'say *Paris, rue, travail, merci* with the r at the back of the throat', { teaches: ['r-silent'] }),
  hMuet: P('h muet', '/pronunciation/h-muet/', 'The explanation and the *J\'hésite* example only (about 120 words).', 'say why it is *j\'habite* and *les‿hommes*',
    { skip: 'The long table of h muet words.', teaches: ['h-muet-aspire'] }),
  hAspire: P('h aspiré', '/pronunciation/h-aspire/', 'The explanation and the *Je hais les hamacs* example only (about 120 words).', 'say why it is *le haricot*, not *l\'haricot*',
    { skip: 'The "fairly complete list" of h aspiré words: look words up when you meet them.', teaches: ['h-muet-aspire'] }),
  silent: P('Silent letters', '/pronunciation/silent-letters/', 'All four sections with their clips (about 350 words): which final consonants you say, which you don\'t, and nasal consonants.', 'read *petit, grand, avec, parc, chef* with the right final sounds',
    { teaches: ['r-silent'] }),
  liaisons: P('Required liaisons', '/pronunciation/required-liaisons/', 'Sections 1–4 with all 23 clips: nominal group, verbal group, short words, fixed expressions.', 'read *les‿amis, vous‿avez, ils‿ont, très‿utile* with the linking sound',
    { teaches: ['liaison'] }),
  enchainement: P('Enchaînement', '/pronunciation/enchainement/', 'Both sections with the 8 clips: what enchaînement is, and how it differs from liaison.', 'say *il‿arrive* and *avec‿elle* as one word each', { teaches: ['liaison'] }),
  elision: P('Elision', '/pronunciation/elision/', 'Sections 1–3: articles, object pronouns (just read), and the other short words like *je, de, ne, que* (about 210 words).', 'say why it is *j\'aime* and *l\'ami*, but *le héros*',
    { skip: 'Section 4 (fixed elisions) and "No elision": come back at A2.', teaches: ['liaison'] }),
  consonants: P('Consonants for beginners', '/pronunciation/consonants-for-beginners/', 'The whole overview (about 180 words, no audio).', 'say which consonant letters are usually silent at the end of a word', { teaches: ['consonants'] }),
  gn: P('GN', '/pronunciation/gn/', 'The whole page and its 5 clips.', 'say *Allemagne, campagne, signe*', { teaches: ['consonants'] }),
  s: P('The letter S', '/pronunciation/s/', 'The whole page and its 7 clips: soft and hard s.', 'hear and say the difference between *poisson* and *poison*', { teaches: ['consonants'] }),

  // Unit 1
  greetings: P('Greetings', '/vocabulary/greetings/', '"Salutations", "What to say (and when)", "What not to say" and "Greeting gestures", with the 4 clips (about 310 words).', 'greet a colleague, a friend and a stranger at three times of day',
    { teaches: ['greetings'] }),
  introductions: P('Introductions', '/vocabulary/introductions/', 'Introduce yourself, introduce others, meeting people, French names: all 17 clips.', 'introduce yourself and one colleague in two sentences each',
    { teaches: ['greetings', 'sappeler'], uses: ['etre'] }),
  bonjour: P('Listening: why bonjour matters', '/listening/de-limportance-de-dire-bonjour/', 'The recording twice: once reading the French column, once with your eyes closed. Then the comprehension questions.', 'answer the comprehension questions without the English column',
    { skip: 'Reading the English column line by line: use it only to check a sentence you could not follow.', teaches: ['greetings'] }),
  nouns: P('Nouns', '/grammar/nouns/', '"Types of nouns", "Singulars and plurals", "Gender" and "Feminine forms and plurals" (about 360 words).', 'say why you learn every noun with its article',
    { skip: 'The related-lesson lists.', teaches: ['gender-articles', 'plurals'] }),
  verbsIntro: P('Introduction to verbs', '/grammar/introduction-to-verbs/', 'The explanation down to the five things a verb changes for (about 230 words).', 'name the three verb groups by their endings', { skip: 'The links in "French verb conjugations".', teaches: ['er-verbs'] }),
  alphabetReview: P('Alphabet (review of day 1)', '/pronunciation/alphabet/', 'Say the 26 letters along with the clips once, quickly.', 'spell your email address aloud', { teaches: ['alphabet'] }),

  // Unit 2
  politeness: P('Politeness', '/vocabulary/politeness/', 'All seven groups (please, thank you, you\'re welcome, excuse me, sorry, good wishes, titles) with the 29 clips.', 'say please, thank you, sorry and excuse me in their formal and informal forms',
    { skip: 'The quiz link (paid after ten a month).', teaches: ['politeness'] }),
  howAreYou: P('How are you? Fine.', '/vocabulary/how-are-you-fine/', '"How are you?" and "I\'m fine", with the 10 clips.', 'ask *ça va ?* and *comment allez-vous ?* and answer both honestly', { teaches: ['politeness'] }),
  bise: P('Listening: la bise', '/listening/bise-a-la-francaise/', 'The recording once reading the French, once without, then "Listening comprehension".', 'answer the comprehension questions',
    { skip: 'The English column (only to check), and "Bises à gogo".', teaches: ['greetings'] }),
  vowelsReview: P('Vowels for beginners (review)', '/pronunciation/vowels-for-beginners/', 'The overview (about 190 words), as a map of the sounds from days 2–5.', 'name the four nasal vowels and the three front rounded vowels', { teaches: ['vowels-oral', 'vowels-nasal'] }),
  subjectPronouns: P('Subject pronouns', '/grammar/subject-pronouns/', 'The whole lesson with its 9 clips.', 'say what *on* means in everyday speech', { teaches: ['subject-pronouns'] }),
  definite: P('Definite article', '/grammar/definite-article/', 'Characteristics, the forms (*le, la, l\', les*) and uses 1–5: several nouns, general sense, topics, "per", countries (about 400 words).', 'say why it is *j\'aime le café* where English says "I like coffee"',
    { skip: 'Uses 6–10 (superlatives, possession, time and date, talking to people, euphony): they return with the topics that need them.', teaches: ['gender-articles'], uses: ['gender-articles'] }),
  erVerbs: P('Regular -er verbs', '/grammar/regular-er-verbs/', 'The conjugation pattern, then pick the 10 verbs from the list you would use about your own week.', 'conjugate *parler* aloud in all six persons',
    { skip: 'The rest of the verb list and the quiz.', teaches: ['er-verbs'], uses: ['subject-pronouns'] }),

  // Unit 3
  essential: P('Essential French', '/vocabulary/essential-french/', 'Communication issues, translation, questions and answers: all 26 clips.', 'ask "How do you say … in French?" and "Can you repeat?" without looking',
    { skip: 'The "More essential French" link list.', teaches: ['politeness'] }),
  iReview: P('The sound i (review of day 5)', '/pronunciation/i/', 'Play the 9 clips once and repeat.', 'say *il dit, ici, vite* with tight, spread lips', { teaches: ['vowels-oral'] }),
  tuVous: P('Tu vs vous', '/grammar/subject-pronouns-tu-vs-vous/', 'All four sections (about 770 words): the rules and the grey areas.', 'say which one you use with a new manager, a teammate your age, and a client',
    { teaches: ['tu-vous'] }),
  present: P('Present tense', '/grammar/present-tense/', 'Uses 1–4, then "French vs English": one French present covers "I work", "I am working" and "I do work" (about 400 words).', 'translate "I am working tomorrow" without inventing a progressive form',
    { skip: 'Use 5 (si clauses, A2) and 6 (historical accounts).', teaches: ['present-tense'], uses: ['er-verbs'] }),

  // Unit 4
  numbersReview: P('Numbers and counting (review of day 3)', '/vocabulary/numbers-and-counting/', '0–19 with the pronunciation of *cinq, six, huit, dix*, then 20–59, with all 66 clips.', 'say every number from 0 to 59 that the clips say, before the speaker',
    { skip: '"French expressions with numbers": idioms, optional.', teaches: ['numbers-0-69'], uses: ['numbers-0-69'] }),
  numbers2059: P('Listening: numbers 20–59', '/listening/numbers-20-59/', 'Both number exercises: write each number you hear, then check.', 'get at least 8 of 10 right in each exercise', { teaches: ['numbers-0-69'], uses: ['numbers-0-69'] }),
  phone: P('Phone numbers', '/listening/phone-numbers/', '"Numéros de téléphone", "French phone prefixes" and the listening practice (about 250 words).', 'say your own number the French way, in pairs',
    { skip: 'International calls, emergency numbers and USSD codes.', teaches: ['phone-numbers'], uses: ['numbers-70-up'] }),
  a: P('The letter A', '/pronunciation/a/', 'The whole page and its 9 clips.', 'say *ma, là, chat, pâte*', { teaches: ['vowels-oral'] }),
  o: P('The letter O', '/pronunciation/o/', 'The whole page and its 8 clips.', 'say *mot* and *mort* with two different o sounds', { teaches: ['vowels-oral'] }),
  ilYa: P('Il y a', '/expressions/il-y-a/', 'Uses 1–3 (*il y a* + article, + number, + quelques), "Il y a in questions" with est-ce que, and "Il y a with negation" (about 260 words).', 'say three things there are and one thing there isn\'t in your flat',
    { skip: '"Il y a in other tenses", questions with inversion, and "il y a = ago" (A2).', teaches: ['il-y-a'], uses: ['indefinite-article', 'est-ce-que'] }),
  avoir: P('Avoir', '/grammar/avoir-lesson/', '"To have, possess", "to be experiencing", and "avoir = to be" (*j\'ai 30 ans, j\'ai faim*), plus "Avoir in action" (about 110 words).', 'say your age, that you are hungry and that you are cold, all with avoir',
    { skip: '"To dupe", "auxiliary verb" (comes with the passé composé on day 47) and the idioms.', teaches: ['avoir'], uses: ['numbers-0-69'] }),

  // Unit 5
  time: P('Telling time', '/grammar/telling-time/', '"French time" and "Telling time in French" with all 17 clips: the 24-hour clock, then *et quart, et demie, moins le quart*.', 'say 9:15, 12:30, 18:45 and 00:00 both ways',
    { skip: 'The "French numbers" section (you have it from days 3 and 12) and the quizzes.', teaches: ['time'], uses: ['numbers-0-69'] }),
  e: P('The letter E', '/pronunciation/e/', 'The whole page and its 13 clips.', 'read *le, les, mer, été, fête* with four different e sounds', { teaches: ['vowels-oral'] }),
  indefinite: P('Indefinite article', '/grammar/indefinite-article/', 'Characteristics, the forms, uses 1–3 and "With negation" (*pas de*) (about 280 words).', 'say why it is *je n\'ai pas de voiture*',
    { skip: '"After expressions of quantity", "avoir envie / besoin" and "adjective before a plural noun": they come with the partitive on day 35.', teaches: ['indefinite-article', 'negation'], uses: ['gender-articles'] }),
  cestIlEst: P('C\'est vs il est', '/grammar/cest-vs-il-est/', 'Both sections: people, then things (about 650 words).', 'say why it is *il est développeur* but *c\'est un bon développeur*',
    { teaches: ['cest-il-est'], uses: ['etre', 'indefinite-article', 'jobs'] }),

  // Unit 6
  calendar: P('Calendar', '/vocabulary/calendar/', 'Days, "What day is it?", "It\'s on…", months and seasons, with all 40 clips.', 'say today\'s day, month and season, and what you do *le lundi*',
    { skip: 'The expressions and the quizzes.', teaches: ['days-months'] }),
  uReview: P('The letter U (review of day 5)', '/pronunciation/u/', 'Play the 10 clips once and repeat.', 'say *tu as vu la rue* cleanly', { teaches: ['vowels-oral'] }),
  etre: P('Être', '/grammar/etre-lesson/', '"To be", "to be someone", "to be somewhere", and "être ≠ to be" (where French uses avoir or faire) (about 170 words).', 'say three sentences where English uses "to be" but French doesn\'t',
    { skip: '"Auxiliary verb" (day 47), "passive voice" (B1) and the expressions.', teaches: ['etre'], uses: ['avoir'] }),
  irVerbs: P('Regular -ir verbs', '/grammar/regular-ir-verbs/', 'The pattern, then pick 5 verbs from the list (*finir, choisir, réussir* are good ones).', 'conjugate *finir* in all six persons', { skip: 'The quiz.', teaches: ['ir-verbs'], uses: ['subject-pronouns'] }),

  // Unit 7
  dates: P('Dates', '/grammar/dates/', 'Today\'s date, another date, talking about the date, dates with days of the week (about 400 words, 4 clips).', 'say today\'s date and your birthday aloud',
    { skip: 'The expressions.', teaches: ['dates'], uses: ['days-months', 'numbers-0-69', 'numbers-70-up'] }),
  parting: P('Saying goodbye', '/vocabulary/parting-words/', 'The whole page with its 17 clips.', 'say goodbye to a colleague on a Friday and to a friend you will see tonight', { teaches: ['greetings'] }),
  accentsReview: P('Accents (review of day 1)', '/pronunciation/accents/', 'Reread the five accent sections; say each example word.', 'spell *élève* and *français* aloud with their accents', { teaches: ['accents'] }),
  aller: P('Aller', '/grammar/aller-lesson/', '"To go", "to be going to", "Aller in action" and "Aller practice".', 'say where you go every day and what you are going to do this weekend',
    { teaches: ['aller', 'futur-proche'] }),

  // Unit 8
  weather: P('Weather', '/vocabulary/weather/', 'The core "Le temps" section with its clips. Add the 8 phrases you would actually use in Ho Chi Minh City to Anki.', 'describe today\'s weather in three sentences',
    { skip: 'Extreme weather, miscellaneous, and the expressions.', teaches: ['weather'], uses: ['faire'] }),
  h: P('The letter H', '/pronunciation/h/', 'The whole page and its 5 clips.', 'say *l\'hôtel* and *le hockey* correctly', { teaches: ['h-muet-aspire'] }),
  faire: P('Faire', '/grammar/faire-lesson/', '"To do / to make", "faire = to be" (weather, maths) and "faire = to sport" (about 260 words).', 'say three things you *fais* every week',
    { skip: '"To have done" (causative, B1) and the idioms.', teaches: ['faire'] }),
  adjectives: P('Adjectives', '/grammar/adjectives/', '"Characteristics" and "Gender and number of French adjectives" (about 220 words).', 'make *grand, actif, heureux* agree with *une collègue*',
    { skip: 'The quizzes.', teaches: ['adjectives'] }),
  introduce: P('Listening: introduce yourself', '/listening/introduce-yourself/', 'The recording twice (reading, then without), and the comprehension questions.', 'answer the questions and reuse two of the speaker\'s sentences about yourself',
    { teaches: ['self-intro-work'], uses: ['etre', 'sappeler'] }),

  // Unit 9
  food: P('Food', '/vocabulary/food/', 'The opening table and "Verbs". Then choose the 15 foods you actually eat or buy, from any section, and play their clips. Those 15 go into Anki.', 'name 15 things in your kitchen, each with its article',
    { skip: 'The other 100-odd foods, the expressions and the comprehension links.', teaches: ['food'] }),
  partitive: P('Partitive article', '/grammar/partitive-article/', 'Characteristics, the forms, "Using partitive articles", "After negation" and "After expressions of quantity" (about 350 words).', 'say *je bois du café*, *je ne bois pas de thé* and *beaucoup de sucre*',
    { skip: '"Avoir envie / besoin" and "adjective before a plural noun" (A2).', teaches: ['partitive'], uses: ['indefinite-article', 'food'] }),
  nasalsReview: P('Nasal vowels (review of day 5)', '/pronunciation/nasal-vowels/', 'Play the 11 clips once and repeat.', 'say *un bon vin blanc*', { teaches: ['vowels-nasal'] }),
  pouvoir: P('Pouvoir', '/grammar/pouvoir-lesson/', 'Ability, request, possibility and permission (about 100 words), and "Pouvoir in action".', 'ask your manager for permission and offer help, both with pouvoir',
    { skip: 'Conditional, subjunctive, *il se peut* and the past tenses (A2 and B1).', teaches: ['modals'] }),

  // Unit 10
  feelings: P('Feelings', '/vocabulary/feelings/', '"Asking about someone\'s feelings", then pick the 8 feelings you would say at work from "Describing" (with their clips).', 'say how you feel today and ask a colleague how they feel',
    { skip: 'The other feelings in the list.', teaches: ['feelings'] }),
  consonantsReview: P('Consonants (review of day 11)', '/pronunciation/consonants-for-beginners/', 'Reread the overview.', 'read *beaucoup, trop, sept, cinq* with the right final sounds', { teaches: ['consonants'] }),
  estCeQue: P('Est-ce que', '/expressions/est-ce-que/', 'The whole lesson (about 340 words).', 'turn three statements into yes/no questions with est-ce que', { teaches: ['est-ce-que'] }),
  negative: P('Negative adverbs', '/grammar/negative-adverbs/', 'The explanation, the two differences from English, two-verb sentences, and from the table learn *ne … pas, jamais, plus, rien, personne*.', 'say five true sentences about yourself, one with each of the five',
    { skip: 'The rest of the table (*guère, nullement*…).', teaches: ['negation'], uses: ['negation'] }),

  // Unit 11
  family: P('Family', '/vocabulary/family/', '"La famille" and "Family by marriage" with their clips: the 12 words you need for your own family go into Anki.', 'name everyone in your close family with *mon, ma, mes*',
    { skip: 'Special terms, "What\'s the difference", and adoptive, foster and godparent families.', teaches: ['family'], uses: ['possessives'] }),
  drinks: P('Drinks', '/vocabulary/drinks/', 'Non-alcoholic drinks with their clips: pick the 6 you order.', 'order three drinks you actually drink', { skip: 'Alcoholic drinks unless you order them.', teaches: ['food', 'cafe'] }),
  b: P('The letter B', '/pronunciation/b/', 'The whole page and its 5 clips.', 'say *bonjour* and *absent*', { teaches: ['consonants'] }),
  d: P('The letter D', '/pronunciation/d/', 'The whole page and its 4 clips.', 'say *grand* and *grande*', { teaches: ['consonants'] }),
  de: P('The preposition de', '/grammar/de-preposition/', 'The contractions (*du, des*) and uses 1–5: origin, reference point, possession, description, contents.', 'say where you are from, and *une tasse de café*',
    { skip: 'Uses 6–12 (cause, manner, ranges, the passive, after verbs and adjectives): A2.', teaches: ['de-possession'], uses: ['gender-articles'] }),
  possessiveDe: P('Possessive de', '/grammar/possessive-de/', 'The whole lesson (about 260 words).', 'say "Minh\'s laptop" and "the team\'s office" in French', { teaches: ['de-possession'] }),
  recentPast: P('Venir de: the recent past', '/grammar/venir-recent-past/', 'The whole lesson (about 160 words).', 'say three things you have just done', { teaches: ['recent-past', 'venir'], uses: ['venir'] }),

  // Unit 12
  body: P('Body', '/vocabulary/body/', 'Play all 33 clips once; the 12 parts you would need at a doctor go into Anki.', 'point at and name 12 body parts', { teaches: ['body-health'] }),
  toiletries: P('Toiletries', '/vocabulary/toiletries-and-cosmetics/', 'Scan the list and add only the 5 things you buy every month.', 'name the 5 things on your shopping list', { skip: 'The other 48 words.', teaches: ['daily-routine'] }),
  c: P('The letter C', '/pronunciation/c/', 'The whole page and its 7 clips.', 'say *ça, café, ici, cœur* correctly', { teaches: ['consonants'] }),
  pronominal: P('Pronominal verbs', '/grammar/pronominal-verbs/', 'Both sections: what pronominal verbs are, and how to conjugate them (about 450 words).', 'conjugate *se lever* in all six persons', { teaches: ['pronominal-verbs'], uses: ['subject-pronouns'] }),
  reflexive: P('Reflexive verbs', '/grammar/reflexive-verbs/', 'The explanation, the *je me réveille / je la réveille* comparison and the body-part rule. From the long list, take only the 10 daily-routine verbs (*se réveiller, se lever, se laver, s\'habiller, se coucher*…).', 'tell your morning in six reflexive verbs',
    { skip: 'The rest of the list (about 60 verbs).', teaches: ['pronominal-verbs', 'daily-routine'], uses: ['pronominal-verbs'] }),

  // Unit 13
  clothing: P('Clothing', '/vocabulary/clothing/', 'Pick the 10 clothes you wear from the women\'s or men\'s list, and the verbs related to clothing (*porter, mettre*).', 'describe what you are wearing today',
    { skip: 'The idioms and the grammar quiz.', teaches: ['clothing'] }),
  colors: P('Colors', '/vocabulary/colors/', '"Couleurs", "Light and dark" and "Agreement", with the 18 clips.', 'say *une chemise blanche, des chaussures marron*', { skip: 'The expressions and quizzes.', teaches: ['clothing', 'adjectives'], uses: ['adjectives'] }),
  f: P('The letter F', '/pronunciation/f/', 'The whole page and its 4 clips.', 'say *neuf* and *clef*', { teaches: ['consonants'] }),
  p: P('The letter P', '/pronunciation/p/', 'The whole page and its 6 clips.', 'say *sept* and *septembre*', { teaches: ['consonants'] }),
  inversion: P('Inversion', '/grammar/inversion/', '"Particularities of French inversion" and "Asking questions" (about 90 words).', 'turn *tu parles anglais ?* and *il travaille ici ?* into inversion questions',
    { skip: 'Incidental clauses, adverbs and adverbial phrases, optional inversion and the notes: they belong to formal writing at B1.', teaches: ['inversion'], uses: ['est-ce-que'] }),

  // Unit 14
  descriptions: P('Descriptions', '/vocabulary/descriptions/', '"Asking for a description", then pick 10 adjectives from "Giving a description" to describe yourself and a colleague.', 'describe yourself and one colleague in three sentences each',
    { skip: 'The other adjectives.', teaches: ['feelings', 'adjectives'], uses: ['adjectives'] }),
  g: P('The letter G', '/pronunciation/g/', 'The whole page and its 6 clips.', 'say *gare, girafe, guitare*', { teaches: ['consonants'] }),
  aPrep: P('The preposition à', '/grammar/a-preposition/', 'The contractions (*au, aux*) and uses 1–4: destination, location, distance and point in time.', 'say where you work, where you go at lunch, and at what time',
    { skip: 'Uses 5–14 (until, range, purpose, characteristic and the rest): A2.', teaches: ['a-preposition'], uses: ['places-au-en', 'time'] }),
  stem: P('Stem-changing verbs', '/grammar/stem-changing-verbs/', 'The introduction, type 1 (*acheter → j\'achète*) and type 2 (*appeler → je m\'appelle*), about 480 words.', 'conjugate *acheter* and *appeler* aloud',
    { skip: 'Type 3 (*payer, envoyer*) and "À noter": A2.', teaches: ['stem-changing'], uses: ['er-verbs'] }),

  // Unit 15
  home: P('Home and furniture', '/vocabulary/home-and-furniture/', 'Play the clips and pick the 10 things in your own flat for Anki.', 'walk through your flat and name 10 things', { skip: 'The other 50-odd words.', teaches: ['home'] }),
  k: P('The sound K', '/pronunciation/k/', 'The whole page and its 4 clips.', 'say *quatre, qui, kilo*', { teaches: ['consonants'] }),
  possessives: P('Possessive adjectives', '/grammar/possessive-adjectives/', 'Characteristics, "Focus on possessor", "Focus on possession" and "French vs English" (about 290 words).', 'say why it is *son bureau* for both "his office" and "her office"',
    { skip: 'The quizzes.', teaches: ['possessives'], uses: ['possessives'] }),
  vouloir: P('Vouloir (Le Conjugueur)', 'https://leconjugueur.lefigaro.fr/conjugaison/verbe/vouloir.html', 'The *présent* table only, plus *je voudrais* from the *conditionnel présent*. (Lawless\'s own vouloir link is broken.)', 'conjugate vouloir aloud and order a coffee with *je voudrais*',
    { skip: 'Every other tense on the page.', teaches: ['modals'] }),
} satisfies Record<string, Page>;
type PageKey = keyof typeof pages;

/** Lawless French for Beginners, units 1–15, as explicit day lists sized to the slot. */
const lawlessByDay: Record<number, [number, PageKey[]]> = {
  15: [1, ['greetings', 'introductions']], 16: [1, ['bonjour', 'nouns', 'verbsIntro', 'alphabetReview']],
  17: [2, ['politeness', 'howAreYou']], 18: [2, ['bise', 'vowelsReview', 'subjectPronouns']], 19: [2, ['definite', 'erVerbs']],
  20: [3, ['essential', 'iReview']], 21: [3, ['tuVous', 'present']],
  22: [4, ['numbersReview', 'numbers2059', 'phone']], 23: [4, ['a', 'o', 'ilYa']], 24: [4, ['avoir']],
  25: [5, ['time', 'e']], 26: [5, ['indefinite', 'cestIlEst']],
  27: [6, ['calendar', 'uReview']], 28: [6, ['etre', 'irVerbs']],
  29: [7, ['dates', 'parting']], 30: [7, ['accentsReview', 'aller']],
  31: [8, ['weather']], 32: [8, ['h', 'faire']], 33: [8, ['adjectives', 'introduce']],
  34: [9, ['food']], 35: [9, ['partitive', 'nasalsReview']], 36: [9, ['pouvoir']],
  37: [10, ['feelings', 'consonantsReview']], 38: [10, ['estCeQue', 'negative']],
  39: [11, ['family', 'drinks']], 40: [11, ['b', 'd', 'de']], 41: [11, ['possessiveDe', 'recentPast']],
  42: [12, ['body']], 43: [12, ['toiletries', 'c', 'pronominal']], 44: [12, ['reflexive']],
  45: [13, ['clothing']], 46: [13, ['colors', 'f', 'p']], 47: [13, ['inversion']],
  48: [14, ['descriptions']], 49: [14, ['g', 'aPrep']], 50: [14, ['stem']],
  51: [15, ['home']], 52: [15, ['k', 'possessives']], 53: [15, ['vouloir']],
};

/** One task from Lawless pages: the scope lists each page, the done-when collects each page's check. */
function lawlessPagesTask(id: string, kind: TaskKind, minutes: number, title: string, keys: PageKey[], extra: Extra = {}): FrenchTask {
  const chosen = keys.map(key => pages[key] as Page);
  const skips = chosen.filter(page => page.skip).map(page => `${page.label}: ${page.skip}`);
  return task(id, kind, minutes, title, `You can ${chosen.map(page => page.check).join('; ')}.`, {
    resource: kind === 'sounds' ? 'lawless-pronunciation' : 'lawless-beginners', url: lawUrl(chosen[0].path),
    detail: 'Read each part, play every clip in it and say the examples aloud. The quizzes need a paid Kwiziq account after ten a month, so skip them.',
    scope: list(chosen.map(page => `${link(page.label, lawUrl(page.path))}: ${page.scope}`)),
    skip: list([...skips, 'The quizzes and the "related lessons" links on every page.']),
    teaches: [...new Set(chosen.flatMap(page => page.teaches ?? []))],
    // A page may rely on what an earlier page in the same task just taught.
    uses: [...new Set(chosen.flatMap((page, i) => (page.uses ?? []).filter(id => !chosen.slice(0, i).some(prev => prev.teaches?.includes(id)))))],
    ...extra,
  });
}

function lawlessTask(day: number, minutes: number): FrenchTask {
  const id = `${dayId(day)}-lawless`;
  const entry = lawlessByDay[day];
  if (!entry) return task(id, 'course', minutes, 'Lawless French: redo your two weakest units', 'Two units redone, with three sentences of your own for each grammar point in them.', {
    resource: 'lawless-beginners', url: `${LAW}/learn-french/french-for-beginners/`,
    detail: 'Use your "took longer" and "lost me" marks and your Anki leeches to choose.',
    scope: list(['Two units from 1–15, no more: the ones your marks point to.', 'In each, only the grammar pages, not the vocabulary or sound pages.', 'Three example sentences of your own for each grammar point.']),
    skip: 'Units that felt fine, and every vocabulary list.',
  });
  const [unit, keys] = entry;
  const days = Object.entries(lawlessByDay).filter(([, [u]]) => u === unit).map(([d]) => Number(d));
  const part = days.length > 1 ? ` (part ${days.indexOf(day) + 1} of ${days.length})` : '';
  return lawlessPagesTask(id, 'course', minutes, `Lawless French, unit ${unit}${part}: ${keys.map(key => pages[key].label).join(', ')}`, keys,
    { url: `${LAW}/learn-french/checklist/unit-${String(unit).padStart(2, '0')}/` });
}

// ─── Listening ───────────────────────────────────────────────────────────────────────────────────────
const voisins = [
  ['A chaotic arrival', '20221010-%C3%A9pisode-1-les-voisins-du-12-bis-en-fran%C3%A7ais-anglais', 8], ['A mysterious delivery', '20221010-%C3%A9pisode-2-un-courrier-myst%C3%A9rieux', 8],
  ['Looking for Awa', '20221010-%C3%A9pisode-3-%C3%A0-la-recherche-d-awa', 7], ['On the metro', '20221010-%C3%A9pisode-4-dans-le-m%C3%A9tro', 8],
  ['At art school', '20221010-%C3%A9pisode-5-%C3%A0-l-%C3%A9cole-d-art', 8], ['At the Décibel', '20221010-%C3%A9pisode-6-au-d%C3%A9cibel', 8],
  ['The maid\'s room', '20221010-%C3%A9pisode-7-la-chambre-de-bonne', 8], ['Rosa\'s birthday', '20221010-%C3%A9pisode-8-anniversaire-de-rosa', 8],
  ['Diane volunteers', '20221010-%C3%A9pisode-9-diane-b%C3%A9n%C3%A9vole', 9], ['At the No Mad', '20221010-%C3%A9pisode-10-au-no-mad', 8],
  ['At the Forum des images', '20221010-%C3%A9pisode-11-au-forum-des-images', 8], ['Mark Constantin', '20221010-%C3%A9pisode-12-mark-constantin', 8],
  ['Awa', '20221010-%C3%A9pisode-13-awa', 8],
] as const;
const voisinsUrl = (slug: string) => `https://francaisfacile.rfi.fr/fr/podcasts/les-voisins-du-12-bis-en-fran%C3%A7ais-anglais/${slug}`;
const rfiExercises = 'Under the audio are two short exercises (*Partie 1* and *Partie 2*). RFI shows them only after you click **Accepter** on its cookie banner, which also allows advertising cookies; that is your call.';

/** RFI's Vietnamese series, oldest first. About 10 minutes each, no transcript. */
const parlez = [
  ['Trên đỉnh Tháp Eiffel', '20240126-tr%C3%AAn-%C4%91%E1%BB%89nh-th%C3%A1p-eiffel'],
  ['Tại cửa hàng lớn Galeries Lafayette', '20240126-t%E1%BA%A1i-c%E1%BB%ADa-h%C3%A0ng-l%E1%BB%9Bn-galeries-lafayette'],
  ['Tại một quán cà phê vỉa hè', '20240126-t%E1%BA%A1i-m%E1%BB%99t-qu%C3%A1n-c%C3%A0-ph%C3%AA-v%E1%BB%89a-h%C3%A8'],
  ['Tại cửa hàng bán phô mai', '20240126-t%E1%BA%A1i-c%E1%BB%ADa-h%C3%A0ng-b%C3%A1n-ph%C3%B4-mai'],
  ['Trên sông Seine', '20240126-tr%C3%AAn-s%C3%B4ng-seine'],
  ['Nghĩa trang Père-Lachaise', '20240227-ngh%C4%A9a-trang-p%C3%A8re-lachaise'],
  ['Tại phiên chợ trời', '20240227-t%E1%BA%A1i-phi%C3%AAn-ch%E1%BB%A3-tr%E1%BB%9Di'],
  ['Ngồi trên taxi', '20240313-ng%E1%BB%93i-tr%C3%AAn-taxi'],
] as const;
const parlezUrl = (slug: string) => `https://francaisfacile.rfi.fr/fr/podcasts/h%E1%BB%8Dc-ti%E1%BA%BFng-ph%C3%A1p-v%E1%BB%9Bi-parlez-vous-paris/${slug}`;

type Video = [id: string, minutes: number, title: string];
/** French Comprehensible Input, A1 playlist, in playlist order (24 videos; days use the first 14). */
const fci: Video[] = [
  ['c2SUQVjklVA', 4, 'Introduction'], ['3ulVBcPpydk', 5, 'En Suisse'], ['in8ORZKfSPk', 7, 'J\'aime bien…'], ['OezZ0xue_yI', 5, 'Vous aimez ce sportif ?'],
  ['5MxUsevYKzA', 4, 'Une routine'], ['QPgEzFucZHo', 11, 'Révision de 10 verbes'], ['21nGI69WyCA', 6, 'Vous préférez lire ou écouter ?'], ['ailNI8RQ9bk', 3, 'Faites la connaissance de mon ami'],
  ['Yc3KB75SqIg', 13, 'Conversation informelle'], ['2bzCXZqGgwU', 8, '5 adjectifs + 5 contraires'], ['IB7eYfhP1BU', 8, 'Chiens ou chats ?'], ['vjtM9uTNF9U', 12, 'Trois personnes célèbres'],
  ['spllNzI4V6A', 15, 'Quels moyens de transport ?'], ['9B1BMElF38g', 18, 'Le weekend'],
];
/** Easy French, chosen from its A1 playlist (43 videos, not graded) to follow the course's topics. */
const easy: Video[] = [
  ['9RRsLDWH8KU', 7, 'What\'s your name?'], ['695ludBa7sc', 13, '9 beginner questions to get to know someone'], ['GP7NNcgK8H4', 11, 'How to talk about what you like'],
  ['VidF6hKAiZo', 6, 'Making plans'], ['MBK7K1Xw3Lc', 5, 'How to order coffee in a French café'], ['HADlVv4nZZQ', 12, 'Inside Hélène\'s new apartment'],
  ['PdmdX9tvJB4', 9, 'Essential shops in a Parisian neighborhood'], ['oXIWKV2VpbA', 10, 'How to order at a French bakery'], ['40IAXVvjSDA', 15, 'Having breakfast in slow French'],
  ['IxHvEOgIkGg', 10, 'Jobs and occupations'], ['ZKnn-l4mLLQ', 9, 'Asking and giving directions'], ['Kw6SlbImmkY', 8, 'Public transport in Paris'],
  ['tcF32PewZqY', 9, 'Morning routine in slow French'], ['KeFJN46cQ_c', 8, 'How to talk about pain'],
];
/** Alice Ayel, "Marie et Médor à Paris" (10 episodes; days use the first 6). */
const alice: Video[] = [
  ['fQ_MKJMDcWk', 6, 'Marie a une obsession'], ['zikPulrqhuc', 10, 'Trop tard !'], ['uuB72nFH19g', 10, 'Tous les croissants !'],
  ['PLy8cffJtZs', 10, 'Monsieur Dutilleul'], ['NVVbdDKqSk0', 10, 'Le pigeon'], ['UZh3Y2Jz-OA', 9, 'Le café noisette'],
];
const playlistOf = { fci: 'PLXweyiR2fMMf-ZrjCNNKWoeq8L6tlSFUV', easy: 'PLnazreCxpqRlvlt5Pf4qn4bUoua5nU2Im', alice: 'PLD0666ZhOzwg6J6LN8lNVvTcEy-j_dvUn' };
type Channel = keyof typeof playlistOf;
const channelInfo: Record<Channel, { resource: string; name: string; how: string }> = {
  fci: { resource: 'fci', name: 'French Comprehensible Input A1', how: 'The drawings and gestures carry the meaning, so the first pass has no subtitles.' },
  easy: { resource: 'easy-french', name: 'Easy French', how: 'Real people at natural speed, slowed down. First pass with French and English subtitles, second with French only.' },
  alice: { resource: 'alice-ayel', name: 'Alice Ayel, *Marie et Médor à Paris*', how: 'A story in simple French. Guess what happened on the first pass, then check with subtitles.' },
};

type Listen = Channel | 'parlez' | 'voisins';
/**
 * Which series fills each day's listening slot. The trial uses French Comprehensible Input, which is
 * built for people who know no French (drawings, gestures, slow repetition). The RFI stories run at
 * natural speed with real plots, so they wait until day 15, after two weeks of Première classe.
 */
export const listenCycle = (day: number): Listen =>
  day <= 13 ? 'fci' : day === 14 ? 'parlez'
    : day <= 28 ? (day % 2 ? 'voisins' : 'parlez')
      : day <= 42 ? (day % 2 ? 'easy' : day === 42 ? 'fci' : 'voisins')
        : (day % 2 ? 'alice' : 'easy');
const played: Record<Listen, number> = { fci: 0, easy: 0, alice: 0, parlez: 0, voisins: 0 };

function videoTask(id: string, day: number, minutes: number, channel: Channel): FrenchTask {
  const list = { fci, easy, alice }[channel];
  const [video, length, title] = list[played[channel]++];
  const info = channelInfo[channel];
  const twice = length * 2 + 3 <= minutes;
  const rewatch = minutes - length - 3;
  // In the trial the goal is the gist from the pictures, not sentences to reuse.
  const trial = day <= 14;
  const done = trial
    ? `${twice ? 'Watched twice' : 'Watched once in full'}, and you can say in English what it was about, plus two French words you recognised.`
    : twice ? 'Watched twice, and three sentences you could reuse written in your notes.' : 'Watched once in full and the first part again, with three reusable sentences in your notes.';
  return task(id, 'listen', minutes, `${info.name}: *${title}* (${length} min)`, done, {
    resource: info.resource, url: `${YT}${video}&list=${playlistOf[channel]}`,
    detail: day === 1
      ? 'Made for people who know no French at all: the teacher draws, points and repeats everything slowly. Following the story from the pictures is the whole goal today; you are not expected to understand the words.'
      : info.how,
    scope: trial
      ? twice
        ? `This one video, twice (about ${length * 2} minutes): first with no subtitles, following the drawings; then with French subtitles on. Do not pause to look words up.`
        : `This one video once (${length} minutes), with no subtitles, following the drawings. No second pass today.`
      : twice
        ? `This one video, twice (about ${length * 2} minutes), then pause on three sentences you could say about yourself and repeat each aloud.`
        : rewatch >= 3
          ? `This one video once in full (${length} minutes), then only the first ${rewatch} minutes again with French subtitles.`
          : `This one video once in full (${length} minutes). No second pass today.`,
    skip: 'Autoplay: stop when this video ends. The next one is another day\'s.',
  });
}

function listenTask(day: number, minutes: number): FrenchTask {
  const id = `${dayId(day)}-listen`;
  const kind = listenCycle(day);
  if (kind === 'voisins') {
    const n = ++played.voisins;
    const [title, slug, length] = voisins[n - 1];
    return task(id, 'listen', minutes, `RFI *Les voisins du 12 bis*, episode ${n}: ${title} (${length} min)`,
      'Heard twice, and either both exercises done or three French words you caught written down.', {
        resource: 'rfi-voisins', url: voisinsUrl(slug),
        detail: n === 1
          ? 'Your first story at natural speed: French scenes with English narration between them. You will miss most of the French, and that is expected; the English carries the plot. There is no transcript, so the second listen is the one that counts.'
          : 'A story in French with English explanations between the scenes. There is no transcript on the page, so the second listen is the one that counts.',
        scope: `This episode, twice. ${rfiExercises}`,
        skip: 'Looking for a transcript (there isn\'t one), and the other RFI series in the sidebar.',
      });
  }
  if (kind === 'parlez') {
    const n = ++played.parlez;
    const [title, slug] = parlez[n - 1];
    return task(id, 'listen', minutes, `RFI *Parlez-vous Paris?* in Vietnamese, episode ${n}: *${title}* (10 min)`,
      'Heard once with full attention, and the French phrases the host repeats written down.', {
        resource: 'rfi-parlez-vi', url: parlezUrl(slug),
        detail: n === 1
          ? 'Short French scenes explained in Vietnamese, with the key phrases repeated. Until day 28 it takes every other listening day, alternating with RFI\'s French–English story *Les voisins du 12 bis*.'
          : 'French scenes explained in Vietnamese.',
        scope: `This episode once (about 10 minutes); then replay only the French lines and say each one aloud. ${rfiExercises}`,
        skip: 'The other 7 episodes: one per listening day is the plan (15 exist; days 14–28 use 8).',
      });
  }
  return videoTask(id, day, minutes, kind);
}

// ─── Output: writing and solo speaking until week 6, then real people ───────────────────────────────
const lessonWrite: Record<number, [string, ConceptId[]]> = {
  20: ['Your job in six sentences, using eight cognates from the lesson, none of them a false friend.', ['cognates', 'jobs']],
  24: ['Three questions you would ask a new colleague, and three true negative sentences about your weekend.', ['negation', 'est-ce-que']],
  30: ['Your final 60-second self-introduction, written out (about 80 words), ready to say from memory.', ['self-intro-work']],
};
/** The most recent Première classe step on or before this day, for writing prompts. */
const latestStep = (day: number) => {
  for (let d = day; d >= 1; d--) { const half = pcHalfByDay.get(d); if (half) return half.step; }
  return pcModules[0].steps[0];
};

function writeTask(id: string, day: number, minutes: number, prompt: string, uses: ConceptId[]): FrenchTask {
  const past = day >= 48 ? ' Add two sentences in the passé composé about what you did yesterday.' : '';
  return task(id, 'write', minutes, 'Write 4–6 sentences', 'Corrected by the coach, the corrected version read aloud once, and each correction turned into an Anki card.', {
    detail: 'Paste your sentences into **Coach → Correct my writing**. Copy the corrected version into your notes and read it aloud.',
    scope: `${prompt}${past} Four to six sentences, no more: short and right beats long and wrong.`,
    skip: 'A dictionary for whole sentences or a translator: write what you can, the coach fixes the rest.',
    uses: day >= 48 ? [...uses, 'passe-compose'] : uses,
  });
}

function outputTask(day: number, minutes: number): FrenchTask {
  const id = `${dayId(day)}-output`;
  const step = latestStep(day);
  const lesson = lessonWrite[day];
  if (day < 36) {
    if (day % 2 === 0) return lesson ? writeTask(id, day, minutes, lesson[0], lesson[1]) : writeTask(id, day, minutes, step.write, step.writeUses);
    if (day >= 31) return task(id, 'speak', minutes, 'Coach role-play: *Introduce yourself to a new team*', 'One full role-play said aloud, and one recording of your introduction listened back to.', {
      detail: 'Open **Coach → Role-play** and answer out loud before you type each reply.',
      scope: 'One role-play, up to 10 replies. Then say your 60-second introduction to your phone once and listen back.',
      skip: 'Writing your replies first and reading them out: say, then type.',
      uses: ['self-intro-work'],
    });
    return task(id, 'speak', minutes, 'Shadow and record yourself', 'Six to eight lines shadowed, one recording compared with the original, and the worst line re-recorded.', {
      resource: 'tv5-premiere-classe', url: `${TV5}/premiere-classe`,
      detail: 'Open the most recent Première classe exercise you did, click **Transcription**, and read along with the video, matching its rhythm.',
      scope: 'Six to eight lines of one video. Record yourself reading them, compare with the original, and re-record the line that sounded worst.',
      skip: 'Whole videos: eight lines done well is the job.',
      uses: ['intonation'],
    });
  }
  if (day === 36) return task(id, 'speak', minutes, 'Set up Tandem and HelloTalk, and send your first voice messages', 'Both profiles set up, and three people sent a voice introduction.', {
    resource: 'tandem', url: 'https://tandem.net/en',
    detail: 'Both are free. Say you speak Vietnamese and English and are learning French. Expect some replies to take a day.',
    scope: 'Two profiles, three voice messages with your self-introduction (under a minute each).',
    skip: 'Paid upgrades, and long text chats: voice is the point.',
    uses: ['self-intro-work'],
  });
  switch ((day - 36) % 7) {
    case 0: case 4: return task(id, 'speak', minutes, 'Speak with a French speaker (Tandem or HelloTalk)', 'Fifteen minutes of real exchange, and one sentence your partner corrected written down.', {
      resource: 'tandem', url: 'https://tandem.net/en',
      detail: 'Offer English or Vietnamese practice in return.',
      scope: `One call or about 10 voice messages, 15 minutes of French. Prepare three questions about: ${step.title.toLowerCase()}. Ask your partner to correct one sentence.`,
      skip: 'Switching to English to be polite: keep it in French and offer your half after.',
      uses: step.writeUses,
    });
    case 2: return task(id, 'speak', minutes, `Coach role-play: *${day < 46 ? 'Order at a café and pay' : 'Introduce yourself to a new team'}*`, 'One role-play finished aloud, and its five most useful phrases in Anki.', {
      detail: 'Open **Coach → Role-play**. Say each reply out loud first, then type it. Type "stop" at the end.',
      scope: 'One scenario, up to 12 replies, then five phrases from it into Anki.',
      skip: 'Starting a second scenario.',
      uses: day < 46 ? ['cafe', 'numbers-0-69'] : ['self-intro-work'],
    });
    case 5: return task(id, 'speak', minutes, 'Voice practice: paste the *Conversation partner* prompt into ChatGPT or Gemini', 'Fifteen minutes spoken, and the three corrections it gave you written down.', {
      detail: 'The prompt is under **Coach → Voice practice prompts**. Switch to voice mode.',
      scope: `Fifteen minutes about your day and your work, including: ${step.title.toLowerCase()}.`,
      skip: 'Reading its replies as text: listen to them.',
      uses: step.writeUses,
    });
    case 6: return task(id, 'write', minutes, 'Write your week in 60–80 words', 'Corrected by the coach and sent to an exchange partner.', {
      detail: 'Correct it with **Coach → Correct my writing** and send the corrected version to an exchange partner.',
      scope: `What you did, what you learned, what was hard: 60–80 words.${day >= 48 ? ' Use the passé composé for what you did.' : ''}`,
      skip: 'Going past 80 words.',
      uses: day >= 48 ? ['passe-compose'] : ['present-tense'],
    });
    default: return writeTask(id, day, minutes, step.write, step.writeUses);
  }
}

// ─── Anki ────────────────────────────────────────────────────────────────────────────────────────────
function ankiTask(day: number): FrenchTask {
  const id = `${dayId(day)}-anki`;
  if (day === 1) return task(id, 'anki', 20, 'Set up Anki and the three decks', 'Three decks imported, limits set, and your first 10 cards done.', {
    resource: 'anki', url: 'https://ankiweb.net/shared/info/893324022',
    detail: 'Anki is free on a computer and on Android (AnkiDroid). On iPhone, review at ankiweb.net instead of buying the app.',
    scope: list([
      `Import the ${link('5000-word deck', 'https://ankiweb.net/shared/info/893324022')}, the ${link('Tatoeba sentence deck', 'https://ankiweb.net/shared/info/1373615545')} and the ${link('38 sounds deck', 'https://ankiweb.net/shared/info/1366502789')}.`,
      'Set new cards a day: 5000-word deck 10, sentence deck 0, sounds deck 20.',
      'Do the first 10 cards.',
    ]),
    skip: 'Every other setting, add-on and theme: the defaults are fine.',
  });
  if (day <= 14) return task(id, 'anki', 20, 'Anki: all reviews, then 10 new words and the sounds deck', 'Nothing due, 10 new words seen, and the sounds deck either done for today or finished.', {
    resource: 'anki',
    detail: 'Say every word aloud before you flip the card. If the audio sounds odd, check the word on Forvo.',
    scope: 'All due reviews, 10 new words, the sounds deck\'s new cards (it is finished by day 3), and the cards you added yesterday from Première classe.',
    skip: '"Custom study" and extra new cards, even on a good day: they come back as reviews tomorrow.',
  });
  if (day === 15) return task(id, 'anki', 20, 'Anki: go to 15 new words a day and start the sentence deck', 'New limits set and today\'s cards done.', {
    resource: 'anki',
    detail: 'From today, every noun you add yourself goes in with its article: *la réunion*, not *réunion*.',
    scope: 'Set the 5000-word deck to 15 new cards and the Tatoeba deck to 5. Then all reviews and today\'s new cards.',
    skip: 'Raising the limits higher than this.',
  });
  return task(id, 'anki', 20, 'Anki: all reviews, 15 new words, 5 new sentences, and your corrections', 'Nothing due, the new cards seen, and every correction since yesterday made into a card.', {
    resource: 'anki',
    detail: 'Reviews come first. A correction card has your sentence on the front and the corrected one on the back: mistakes you review stop coming back.',
    scope: 'All due reviews, 15 new words, 5 new sentences, and one card per correction from the coach or a partner since yesterday.',
    skip: 'New cards on a day when reviews alone take 20 minutes: do reviews only that day.',
  });
}

// ─── Sounds and the trial lessons ────────────────────────────────────────────────────────────────────
const soundsTasks: Record<number, FrenchTask | 'lesson'> = {
  1: lawlessPagesTask('d01-sounds', 'sounds', 30, 'Lawless French: the alphabet and the accents', ['alphabet', 'accents']),
  2: 'lesson',
  3: 'lesson',
  4: 'lesson',
  5: lawlessPagesTask('d05-sounds', 'sounds', 30, 'Lawless French: the sounds i and u, and nasal vowels', ['i', 'u', 'nasals'], {
    detail: 'Read each part, play every clip and say it after the speaker. Then search *tu*, *tout*, *rue* and *roue* on YouGlish French and repeat each after three speakers.',
    uses: ['vowels-oral', 'vowels-nasal'],
  }),
  6: 'lesson',
  7: lawlessPagesTask('d07-sounds', 'sounds', 30, 'Lawless French: the R, the h and silent letters', ['r', 'hMuet', 'hAspire', 'silent'], { uses: ['r-silent'] }),
  8: 'lesson',
  9: lawlessPagesTask('d09-sounds', 'sounds', 30, 'Lawless French: liaison, enchaînement and elision', ['liaisons', 'enchainement', 'elision'], { uses: ['liaison'] }),
  10: task('d10-sounds', 'sounds', 30, 'Shadow a Première classe video, line by line', 'The whole video shadowed, and five lines recorded and compared.', {
    resource: 'tv5-premiere-classe', url: seriesUrl('prononciation-laccentuation-de-la-derniere-syllabe'),
    detail: 'Today\'s pronunciation series is about stress on the last syllable, so shadow its video. Play one line, pause, and repeat it with the same rhythm and melody.',
    scope: 'Exercise 1\'s video, with **Transcription** open: every line once. Then record five lines and compare with the original.',
    skip: 'The exercises themselves: they are in today\'s Première classe task.',
    uses: ['intonation', 'liaison'],
  }),
  11: lawlessPagesTask('d11-sounds', 'sounds', 30, 'Lawless French: consonants, gn and s', ['consonants', 'gn', 's'], {
    detail: 'Read each part and say every clip after the speaker. Then say *Allemagne, campagne, poisson, poison* and check them on Forvo.',
  }),
  12: 'lesson',
  13: task('d13-sounds', 'sounds', 30, 'Record yourself reading a Première classe transcript', 'Two recordings made, and three differences from the original written down and fixed.', {
    resource: 'tv5-premiere-classe', url: `${TV5}/premiere-classe/les-salutations`,
    detail: 'Play the video and your recording back to back.',
    scope: 'One module 1 video of your choice: read its transcript aloud and record it, note three differences, fix them in a second recording.',
    skip: 'More than one video.',
    uses: ['vowels-oral', 'vowels-nasal', 'r-silent', 'liaison', 'intonation'],
  }),
};
const trialLessonByDay: Record<number, [string, string, ConceptId[], ConceptId[]]> = {
  2: ['fr-sounds-vowels', 'French vowels that English and Vietnamese don\'t have', ['vowels-oral'], []],
  3: ['fr-numbers-small', 'Numbers 0–69: count, give your age, understand a price', ['numbers-0-69'], ['vowels-oral']],
  4: ['fr-sounds-nasals', 'Nasal vowels: no n at the end', ['vowels-nasal'], ['vowels-oral']],
  6: ['fr-sounds-r-silent', 'The French r and the letters you don\'t say', ['r-silent'], []],
  8: ['fr-sounds-rhythm', 'Rhythm, linking and melody', ['liaison', 'intonation'], ['r-silent']],
  12: ['fr-numbers-big', 'From 70 up: phone numbers, prices, times and years', ['numbers-70-up', 'phone-numbers', 'time'], ['numbers-0-69', 'liaison']],
};
const a1LessonByDay: Record<number, [string, string, ConceptId[], ConceptId[]]> = {
  15: ['fr-gender-articles', 'Every noun has a gender: articles and how to remember them', ['gender-articles', 'indefinite-article'], []],
  17: ['fr-verbs-system', 'Verbs as a system: pronouns, être, avoir, aller, faire and -er verbs', ['subject-pronouns', 'tu-vous', 'etre', 'avoir', 'aller', 'faire', 'er-verbs'], ['etre', 'sappeler']],
  20: ['fr-cognates', 'Words you already know, and the ones that lie', ['cognates'], ['gender-articles']],
  24: ['fr-negation-questions', 'Saying no and asking questions', ['negation', 'est-ce-que', 'inversion', 'questions-basic'], ['er-verbs', 'etre', 'avoir']],
  30: ['fr-self-intro', 'Introduce yourself at work', ['self-intro-work'], ['etre', 'sappeler', 'jobs', 'negation', 'numbers-0-69']],
  47: ['fr-passe-compose', 'Talking about what you did: the passé composé', ['passe-compose'], ['avoir', 'er-verbs', 'negation']],
};
const lessonTask = ([id, title, teaches, uses]: [string, string, ConceptId[], ConceptId[]], minutes: number) =>
  task(id, 'lesson', minutes, title, 'All three checks answered right before you opened the answers.', {
    lessonId: id,
    detail: 'Read it through, do the worked example out loud, then answer the three checks before opening the answers.',
    scope: 'The lesson in this app, top to bottom: sections, worked example, the misconception, the recap and three checks.',
    skip: 'The sources at the end: they are for checking a detail, not for today.',
    teaches, uses,
  });

const focus: Record<number, string> = {
  1: 'Set up Anki, learn the French alphabet and accents, and do your first Première classe series.',
  2: 'The French vowels your mouth has never made, and the silent e in module 1.',
  3: 'Numbers 0–69: count, give your age and understand a price. Then introduce yourself with être and s\'appeler.',
  4: 'Nasal vowels, the sound that most gives away a beginner, and the alphabet in Première classe.',
  5: 'Drill u against ou and the nasal vowels, then talk about your family with mon, ma, mes.',
  6: 'The French r and the letters you don\'t say, then sounds and spellings.',
  7: 'R, h and silent letters with Lawless, and saying where you are from.',
  8: 'Rhythm, liaison and intonation: why French sounds like one long word.',
  9: 'Liaison, enchaînement and elision in practice, and talking about hobbies with aimer.',
  10: 'Shadow a whole video line by line, and stress on the last syllable.',
  11: 'Consonants, gn and s, and suggesting an outing with est-ce que.',
  12: 'Numbers from 70 up: phone numbers, prices and the 24-hour clock. Then questions that rise at the end.',
  13: 'Record yourself and compare with a native speaker, and order at a café.',
  14: 'Trial check: rate yourself, ask Chi two questions, and decide whether to step up to 2 hours a day.',
  15: 'From today, 2 hours a day. Gender and articles, and the first Lawless unit.',
  17: 'Verbs as a system, the backbone of everything you will say.',
  20: 'Cognates and false friends: thousands of words you already know, and the ones that lie.',
  22: 'Numbers again, ten days later: 0–59 by ear and your phone number the French way.',
  24: 'Negation and the three ways to ask a question.',
  25: 'Telling the time both ways, using the numbers from days 3 and 12.',
  30: 'Your self-introduction at work: write it, say it, record it.',
  36: 'Week 6: you start speaking with real people. Set up Tandem and HelloTalk.',
  47: 'The passé composé: saying what you did yesterday at work.',
  55: 'End of A1: sit an official DELF A1 sample under exam timing, your first objective check.',
  56: 'The DELF A1 speaking part, the can-do checkpoint, and a last review before A2.',
};

const dayId = (day: number) => `d${String(day).padStart(2, '0')}`;
const lessonDays = new Set(Object.keys(a1LessonByDay).map(Number));
const pcDays = [...Array.from({ length: 14 }, (_, i) => i + 1), ...Array.from({ length: 42 }, (_, i) => i + 15).filter(day => !lessonDays.has(day))];
const pcHalfByDay = new Map(pcDays.map((day, i) => [day, pcHalves[i]] as const).filter(([, half]) => half));

function pcOrReview(day: number, minutes: number): FrenchTask {
  const half = pcHalfByDay.get(day);
  if (half) return pcTask(`${dayId(day)}-course`, half, minutes);
  return task(`${dayId(day)}-course`, 'course', minutes, 'Première classe: redo the four series you found hardest', 'Four series redone with the transcript off, and your notes updated.', {
    resource: 'tv5-premiere-classe', url: 'https://apprendre.tv5monde.com/fr/exercices/premiere-classe',
    detail: 'With a free account the site shows your scores. Without one, use your notes and your "took longer" marks.',
    scope: 'Four series from modules 4–6, no more, transcript off.',
    skip: 'Modules 1–3 and the culture series.',
  });
}

function buildDay(day: number): PlanUnit {
  const id = dayId(day);
  const phase: PhaseId = day <= 14 ? 'trial' : 'a1';
  const tasks: FrenchTask[] = [ankiTask(day)];
  if (phase === 'trial') {
    if (day === 14) {
      tasks.push(task('d14-checkpoint', 'checkpoint', 20, 'Trial checkpoint: rate yourself', 'Every statement rated.', { checkpointId: 'cd-trial',
        detail: 'Rate each statement honestly. "With help" is fine at this stage.',
        scope: 'The five trial statements in **Checkpoints**, and nothing else.' }));
      tasks.push(task('d14-decide', 'admin', 10, 'Ask Chi two questions, then decide on 2 hours a day', 'Both questions sent, and a yes or no on day 15 written down.', {
        detail: 'If the answers still point to French and the trial felt sustainable, day 15 starts the 2-hour days.',
        scope: '1. Which stacks or teams do French-speaking hires usually land in? 2. What French level gets someone hired: spoken B1 in an interview, or B2 or a DELF certificate?' }));
    } else {
      const sounds = soundsTasks[day];
      tasks.push(sounds === 'lesson' ? lessonTask(trialLessonByDay[day], 30) : sounds);
    }
    tasks.push(pcOrReview(day, 25), listenTask(day, 15));
  } else if (lessonDays.has(day)) {
    tasks.push(lessonTask(a1LessonByDay[day], 40), lawlessTask(day, 20), listenTask(day, 20), outputTask(day, 20));
  } else if (day === 55) {
    tasks.push(task('d55-mock', 'mock', 80, 'Sit the official DELF A1 sample: listening, reading and writing', 'All three parts done in one sitting, on the clock.', { mockId: 'mock-a1',
      detail: 'No dictionary, no pausing. The papers and audio are in **Mock exams**.',
      scope: 'Listening about 20 minutes (each recording twice, as in the exam), reading 30 minutes, writing 30 minutes.',
      skip: 'The speaking part: it is tomorrow.', teaches: ['delf-format'] }));
    tasks.push(task('d55-mark', 'admin', 20, 'Mark your DELF A1 sample and log the scores', 'Three scores out of 25 logged in **Mock exams**.', {
      detail: 'A low skill is not a failure: it tells you what to push in the A2 weeks.',
      scope: 'Listening and reading with the marking key; writing with the grid, strictly.',
      skip: 'Speaking: you add it tomorrow.' }));
  } else if (day === 56) {
    tasks.push(task('d56-checkpoint', 'checkpoint', 30, 'End-of-A1 checkpoint: rate yourself', 'Every statement rated, and your marks copied for Claude.', { checkpointId: 'cd-a1',
      detail: 'Rate each statement next to your mock score. Anything at "Not yet" goes into your notes for the A2 weeks.',
      scope: 'The A1 statements, then mark any day in this phase that ran long or lost you, then **Copy for Claude**.' }));
    tasks.push(task('d56-speak', 'speak', 20, 'DELF A1 speaking: the three parts of the sample', 'All three parts done aloud and scored with the speaking grid.', {
      detail: 'Use the speaking candidate paper in **Mock exams**, with an exchange partner or **Coach → Role-play** (*Order at a café and pay*).',
      scope: 'Ten minutes of preparation, then the guided interview, the information exchange and the role-play. Add the score to your DELF A1 result.',
      uses: ['self-intro-work', 'questions-basic', 'numbers-0-69', 'cafe'] }));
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
