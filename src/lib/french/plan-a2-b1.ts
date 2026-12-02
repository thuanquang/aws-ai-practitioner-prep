import type { FrenchTask, PhaseId, PlanUnit, TaskKind } from './types';

/**
 * Weeks 9–26 (study days 57–182): A2, then B1, at 2 hours a study day. Written week by week;
 * each week is 840 minutes. Links were opened on 2026-12-02.
 */

const TV5 = 'https://apprendre.tv5monde.com/fr/exercices';
const FI = 'https://www.laits.utexas.edu/fi';
const TEX = 'https://utexas.pressbooks.pub/texfrenchgrammar/chapter';
const LAW = 'https://www.lawlessfrench.com/learn-french/checklist';
const YT = 'https://www.youtube.com/playlist?list=';
const FEI = 'https://www.france-education-international.fr';

const task = (id: string, kind: TaskKind, minutes: number, title: string, extra: Partial<FrenchTask> = {}): FrenchTask =>
  ({ id, kind, minutes, title, ...extra });
const link = (label: string, url: string) => `[${label}](${url})`;
const tex = (label: string, slug: string) => link(label, `${TEX}/${slug}/`);

// Français Interactif chapters 6–13: the A2 spine. Each chapter page links its vocabulary, videos, Tex grammar and a self-test.
type Chapter = { n: number; title: string; english: string; grammar: [string, string][] };
const chapters: Chapter[] = [
  { n: 6, title: 'La ville', english: 'the city', grammar: [['-re verbs', 'vre1'], ['à and de with the article', 'pre2'], ['ce, cette, ces', 'det7'], ['passé composé with avoir', 'tap2'], ['passé composé with être', 'tap3']] },
  { n: 7, title: 'Les fêtes', english: 'celebrations', grammar: [['ouvrir-type verbs', 'vir2'], ['direct object pronouns', 'pro5'], ['indirect object pronouns', 'pro8'], ['imparfait: forms', 'tap5'], ['imparfait: states and habits', 'tap6']] },
  { n: 8, title: 'La maison', english: 'home', grammar: [['passé composé of pronominal verbs', 'tap4'], ['the pronoun y', 'pro6'], ['the pronoun en', 'pro7'], ['the imperative', 'tai1'], ['venir', 'virr8']] },
  { n: 9, title: 'Médias', english: 'media', grammar: [['qui and que', 'pror1'], ['ne … jamais, rien, personne', 'neg3'], ['dire, lire, écrire', 'virr11'], ['vouloir, pouvoir, devoir', 'vm1'], ['passé composé vs imparfait in a story', 'tap8']] },
  { n: 10, title: 'Mode, forme et santé', english: 'clothes, fitness and health', grammar: [['mettre', 'vre3'], ['interrogative pronouns', 'int5'], ['il faut, il est important de', 'vim1'], ['moi, toi, lui (stressed pronouns)', 'pro4']] },
  { n: 11, title: 'Les études', english: 'studies', grammar: [['savoir vs connaître', 'virr10'], ['suivre, vivre', 'vre4'], ['il y a meaning "ago"', 'adv5'], ['the subjunctive: regular forms', 'tas1'], ['the subjunctive: irregular forms', 'tas2'], ['the subjunctive after il faut que', 'tas3a']] },
  { n: 12, title: 'La vie professionnelle', english: 'working life', grammar: [['the subjunctive of doubt', 'tas3b'], ['depuis, pendant, pour', 'prep1'], ['adverbs', 'adv2'], ['bon/meilleur, bien/mieux', 'adj8'], ['the simple future', 'taf2'], ['irregular futures', 'taf3']] },
  { n: 13, title: 'L\'amour et l\'argent', english: 'love and money', grammar: [['the future: when to use it', 'taf4'], ['the subjunctive of will and emotion', 'tas4'], ['the conditional', 'tac1'], ['si clauses', 'tac3']] },
];
const chapterUrl = (n: number) => `${FI}/toc/${String(n).padStart(2, '0')}/`;

function chapterTasks(week: string, chapter: Chapter, minutes: [number, number] | number): FrenchTask[] {
  const { n, title, english, grammar } = chapter;
  const url = chapterUrl(n);
  const grammarLinks = grammar.map(([label, slug]) => tex(label, slug)).join(' · ');
  const selfTest = link(`Testez-vous, chapter ${n}`, `${FI}/tv/${String(n).padStart(2, '0')}/`);
  if (typeof minutes === 'number') return [task(`${week}-course`, 'course', minutes, `Français Interactif, chapter ${n}: *${title}* (${english})`, {
    resource: 'francais-interactif', url,
    detail: `A lighter pass: learn the vocabulary list with its audio, watch two interview videos, then read the grammar: ${grammarLinks}. Finish with ${selfTest}.`,
  })];
  return [
    task(`${week}-course-1`, 'course', minutes[0], `Français Interactif, chapter ${n}: *${title}*, vocabulary and videos`, {
      resource: 'francais-interactif', url,
      detail: `On the chapter page, play the vocabulary audio and say each word, then watch the introduction, the *vocabulaire en contexte* clips and at least four interviews. Pause after each answer and repeat one sentence. Add the 20 most useful words to Anki, nouns with their article.`,
    }),
    task(`${week}-course-2`, 'course', minutes[1], `Français Interactif, chapter ${n}: grammar and self-test`, {
      resource: 'francais-interactif', url,
      detail: `Read each grammar point in Tex's French Grammar, do its dialogue and self-check exercises: ${grammarLinks}. Then take ${selfTest}. Write down the two points you got wrong most and ask the coach about them.`,
    }),
  ];
}

// Lawless French for Beginners, units 16–30: the A2 half of the path.
const lawlessUnits: Record<number, string> = {
  16: 'adverbs and devoir', 17: 'question words, and savoir vs connaître', 18: 'ce, cette, ces and regular -re verbs',
  19: 'prepositions, and dormir, partir, sortir', 20: 'the passé composé and its two auxiliaries', 21: 'et, mais, ou, and the imparfait',
  22: 'passé composé or imparfait?', 23: 'direct object pronouns, and dire, écrire, lire', 24: 'indirect object pronouns and the imperative',
  25: 'the pronoun y and the simple future', 26: 'the pronoun en and the conditional', 27: 'subordinating conjunctions and the plus-que-parfait',
  28: 'à or de before an infinitive', 29: 'stressed pronouns and the present participle', 30: 'comparing with adverbs',
};
function lawlessTask(week: string, slot: 1 | 2, unit: number | 'review', minutes: number): FrenchTask {
  const id = `${week}-lawless-${slot}`;
  if (unit === 'review') return task(id, 'course', minutes, 'Lawless French: redo the two units 16–30 you found hardest', {
    resource: 'lawless-beginners', url: `${LAW}/unit-22/`,
    detail: 'Unit 22, passé composé or imparfait, is the usual one. For each unit, reread the lessons and write five sentences about your own week that use the point.',
  });
  return task(id, 'course', minutes, `Lawless French, unit ${unit}: ${lawlessUnits[unit]}`, {
    resource: 'lawless-beginners', url: `${LAW}/unit-${unit}/`,
    detail: 'Work through every lesson on the unit checklist: read it, play the audio and say the examples aloud. Then write three sentences of your own for each grammar point. Skip the paid quizzes.',
  });
}

// Listening
const easyA2B1 = `${YT}PLnazreCxpqRmpb4lGvzvCGXIXZkL3Nc27`;
const easyB1 = `${YT}PLnazreCxpqRkOoB4MhjCtN0R_6IhLgQfp`;
const fciA2 = `${YT}PLXweyiR2fMMdOhjVUW5416qBAtB_YZag5`;
const jff = 'https://francaisfacile.rfi.fr/fr/podcasts/journal-en-fran%C3%A7ais-facile/';
const javaFr = 'https://fr.linkedin.com/learning/l-essentiel-de-java-10437557';

const easyTask = (week: string, slot: number, minutes: number, b1: boolean): FrenchTask =>
  task(`${week}-listen-${slot}`, 'listen', minutes, `Easy French, ${b1 ? 'B1' : 'A2–B1'} playlist: three street interviews`, {
    resource: 'easy-french', url: b1 ? easyB1 : easyA2B1,
    detail: 'Pick up where you stopped last week. Watch each video once with French subtitles only, then once more and pause to repeat the answers you like. Add five real phrases to Anki.',
  });
const jffTask = (week: string, slot: number, minutes: number): FrenchTask =>
  task(`${week}-listen-${slot}`, 'listen', minutes, 'RFI *Journal en français facile*: one episode a day, five days', {
    resource: 'rfi-jff', url: jff,
    detail: 'Ten minutes of world news in simple French. Listen once without the transcript and note the topics, then read the transcript while listening. Look up only the words that come back across episodes. Finish by retelling one story aloud in four or five sentences: listening you then say is listening you keep.',
  });
const linkedinTask = (week: string, slot: number, minutes: number, course: 'java' | 'agile' | 'cloud'): FrenchTask => {
  const name = { java: '*L\'essentiel de Java*', agile: 'the *Maîtriser les méthodes agiles* path', cloud: '*Découvrir le cloud computing*' }[course];
  return task(`${week}-listen-${slot}`, 'listen', minutes, `LinkedIn Learning in French: ${name}`, {
    resource: 'linkedin-fr', url: course === 'java' ? javaFr : undefined,
    detail: `${course === 'java' ? '' : 'Search LinkedIn Learning for the title with the content language set to French. '}Watch a section on something you already know, with the French transcript open. Copy ten work words into Anki: they are the words you will need in a French-speaking team. Then explain one idea from the section aloud, as if to a new colleague.`,
  });
};

// Speaking and writing
const exchange = (week: string, minutes: number, topic: string): FrenchTask =>
  task(`${week}-speak-1`, 'speak', minutes, `Talk with an exchange partner: ${topic}`, {
    resource: 'tandem', detail: `A call or voice messages on Tandem or HelloTalk. Prepare three questions and one short story about ${topic}. Ask your partner to correct one sentence you said, and write it down.`,
  });
const rolePlay = (week: string, minutes: number, scenario: string, extra = ''): FrenchTask =>
  task(`${week}-speak-2`, 'speak', minutes, `Coach role-play: *${scenario}*`, {
    detail: `Open **Coach → Role-play**, pick *${scenario}*, and say each reply out loud before typing it. Type "stop" at the end and add its five useful phrases to Anki.${extra}`,
  });
const voice = (week: string, minutes: number, prompt: string, how: string): FrenchTask =>
  task(`${week}-speak-2`, 'speak', minutes, `Voice practice: the *${prompt}* prompt in ChatGPT or Gemini`, {
    detail: `The prompt is under **Coach → Voice practice prompts**. ${how}`,
  });
const writeTask = (week: string, minutes: number, title: string, how: string): FrenchTask =>
  task(`${week}-write`, 'write', minutes, title, { detail: `${how} Correct it with **Coach → Correct my writing**, then read the corrected version aloud.` });

const anki = (week: string, phase: PhaseId): FrenchTask => task(`${week}-anki`, 'anki', 140,
  phase === 'a2' ? 'Anki every day: reviews, 15 new words, 5 new sentences' : 'Anki every day: reviews, 10 new words, and your own cards',
  { resource: 'anki', detail: phase === 'a2'
    ? 'About 20 minutes a day. You reach about word 800 of the 5000-word deck as A2 starts. Add your own cards from courses and conversations, nouns with their article, and one card for every correction you get: your sentence on the front, the fixed one on the back.'
    : 'About 20 minutes a day. Slow the frequency deck to 10 new words and spend the time on cards you made from mistakes the coach and your partners corrected.' });

const weekId = (n: number) => `w${String(n).padStart(2, '0')}`;
const unit = (n: number, phase: PhaseId, focus: string, tasks: FrenchTask[]): PlanUnit =>
  ({ id: weekId(n), kind: 'week', phase, startDay: (n - 1) * 7 + 1, length: 7, focus, tasks });

const pcTravel = 'https://apprendre.tv5monde.com/fr/exercices/premiere-classe/les-voyages';

function a2Week(n: number): PlanUnit {
  const w = weekId(n);
  const lawless: [number | 'review', number | 'review'] | null = n <= 16
    ? ([[16, 17], [18, 19], [20, 21], [22, 23], [24, 25], [26, 27], [28, 29], [30, 'review']][n - 9] as [number | 'review', number | 'review'])
    : null;
  const late = n >= 14;

  if (n === 17) {
    return unit(n, 'a2', 'End of A2: the last chapter, then an official DELF A2 sample under exam timing and the A2 checkpoint.', [
      anki(w, 'a2'),
      ...chapterTasks(w, chapters[7], 150),
      task(`${w}-mock`, 'mock', 180, 'Sit the official DELF A2 sample', { mockId: 'mock-a2',
        detail: 'Do listening, reading and writing in one sitting with a timer, then the speaking part with the coach or a partner. Mark it with the key and the grids, and log your four scores in **Mock exams**.' }),
      task(`${w}-checkpoint`, 'checkpoint', 30, 'End-of-A2 checkpoint: rate yourself', { checkpointId: 'cd-a2',
        detail: 'Rate each statement next to your mock score. Anything at "Not yet" becomes a priority in the first B1 weeks. Mark any week that ran long or lost you, and copy your marks for Claude.' }),
      easyTask(w, 1, 90, false),
      jffTask(w, 2, 90),
      exchange(w, 50, 'what you have learned in four months, and why you are learning French'),
      voice(w, 50, 'Standup role-play', 'Run it twice: once about a real ticket from this week, once about an imaginary bug.'),
      writeTask(w, 60, 'Rewrite your mock A2 writing', 'Take the mock\'s writing task and write it again from scratch, using the key\'s feedback and the grid.'),
    ]);
  }

  const course = n === 9
    ? [
      task(`${w}-course-1`, 'course', 120, 'Première classe, module 7 (travel), steps 1–2: choosing a destination, booking with the passé composé', {
        resource: 'tv5-premiere-classe', url: `${pcTravel}#ssmodule563`,
        detail: `The last Première classe module. Do all four series of ${link('step 1', `${pcTravel}#ssmodule563`)} and ${link('step 2', `${pcTravel}#ssmodule564`)}, transcript on the second time through.`,
      }),
      task(`${w}-course-2`, 'course', 120, 'Première classe, module 7, steps 3–4: visiting, and telling the story of a trip', {
        resource: 'tv5-premiere-classe', url: `${pcTravel}#ssmodule565`,
        detail: `Do ${link('step 3', `${pcTravel}#ssmodule565`)} and ${link('step 4', `${pcTravel}#ssmodule566`)}. Step 4 is your first long story in the past: say it aloud about a real trip.`,
      }),
    ]
    : chapterTasks(w, chapters[n - 10], [120, 120]);

  const listen: FrenchTask[] = [easyTask(w, 1, 70, false)];
  listen.push(late ? linkedinTask(w, 2, 70, 'java') : task(`${w}-listen-2`, 'listen', 70, 'French Comprehensible Input, A2 playlist: four videos', {
    resource: 'fci', url: fciA2, detail: 'Watch without subtitles first, then with French subtitles. Pause on any sentence you could reuse about yourself and say it in your own version.',
  }));
  if (late) listen.push(jffTask(w, 3, 70));
  else if (n === 12) listen.push(task(`${w}-listen-3`, 'course', 70, 'TV5MONDE *La grammaire en A2*: passé composé or imparfait', {
    resource: 'tv5-grammaire-a2', url: `${TV5}/la-grammaire-en-a2/le-passe-compose-et-limparfait`,
    detail: 'Video-based exercises on the A2 tense that trips everyone up. It pairs with Lawless unit 22 this week.',
  }));
  else listen.push(task(`${w}-listen-3`, 'listen', 70, 'TV5MONDE A2: two video series on work or daily life', {
    resource: 'tv5-a2', url: `${TV5}/a2-elementaire`,
    detail: 'Filter by a theme you care about. Do each series without the transcript, then with it. Each series has about four short exercises.',
  }));

  const speaking: Record<number, [string, FrenchTask]> = {
    9: ['a trip you took', rolePlay(w, 40, 'Tell a colleague about your weekend')],
    10: ['your neighborhood in Ho Chi Minh City', rolePlay(w, 40, 'Tell a colleague about your weekend', ' Use at least three verbs with être in the passé composé.')],
    11: ['Tết and a festival you love', voice(w, 40, 'Conversation partner', 'Talk about holidays when you were a child: that is the imparfait.')],
    12: ['your home, and the city you grew up in', rolePlay(w, 40, 'Order at a café and pay', ' Try it at level A2 this time, and ask the server a question about the menu.')],
    13: ['a news story you read this week', rolePlay(w, 40, 'Daily standup update')],
    14: ['sport, health and how you relax', rolePlay(w, 40, 'Daily standup update', ' Give the update about a real ticket from your job.')],
    15: ['your studies and your software engineering degree', voice(w, 40, 'Standup role-play', 'Do it three times and try to drop one hesitation each time.')],
    16: ['your job and your plans for next year', rolePlay(w, 40, 'Job interview for a French-speaking track', ' It is a B1 scenario: set the level to A2 and keep your answers short.')],
  };
  const [topic, second] = speaking[n];

  const writing: Record<number, [string, string]> = {
    9: ['Email a friend about a trip (60–80 words)', 'Where you went, what you did, how it was. Use the passé composé.'],
    10: ['Describe your neighborhood for a French visitor (80 words)', 'What is there, where things are, what you like. Use ce, cette, ces.'],
    11: ['Tell how your family celebrated Tết when you were a child (80–100 words)', 'Habits and scenery in the imparfait, one event in the passé composé.'],
    12: ['A message to a landlord about a problem in your flat (80 words)', 'Polite and clear: what is wrong, since when, what you would like. Use y or en once.'],
    13: ['Comment on a news item (80–100 words)', 'Say what happened and what you think. Use qui and que in at least two sentences.'],
    14: ['Advice to a colleague who works too much (80–100 words)', 'Use il faut, il est important de, and the imperative.'],
    15: ['Your studies and why you chose software engineering (100 words)', 'Use depuis, il y a ("ago"), and one sentence with il faut que + subjunctive.'],
    16: ['Where you will be in a year: your job and your French (100–120 words)', 'Use the simple future, and one sentence with je doute que.'],
  };
  const [writeTitle, writeHow] = writing[n];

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
    lawlessTask(w, 1, lawless![0], 60),
    lawlessTask(w, 2, lawless![1], 60),
    ...listen,
    exchange(w, 40, topic),
    second,
    writeTask(w, 50, writeTitle, writeHow),
  ]);
}

// B1: TV5MONDE B1 and Mieux se comprendre, Tex grammar at B1, DELF practice, and the work scenarios.
const mieux = [
  { slug: 'les-defis-de-la-communication-interculturelle', title: 'Les défis de la communication interculturelle', english: 'the challenges of intercultural communication' },
  { slug: 'la-notion-de-culture', title: 'La notion de culture', english: 'what culture means' },
  { slug: 'la-culture-en-action', title: 'La culture en action', english: 'culture in action' },
  { slug: 'les-competences-interculturelles', title: 'Les compétences interculturelles', english: 'intercultural skills' },
];
const mieuxTask = (week: string, slot: number, index: number): FrenchTask => {
  const module = mieux[index];
  return task(`${week}-course-${slot}`, 'course', 90, `TV5MONDE *Mieux se comprendre*, module ${index + 1}: *${module.title}*`, {
    resource: 'tv5-mieux', url: `${TV5}/mieux-se-comprendre/${module.slug}`,
    detail: `A B1 module on ${module.english}. Do every step with the transcript off first. Note one situation you have lived, with clients or colleagues, and tell it to your exchange partner this week.`,
  });
};
const tv5B1 = (week: string, slot: number, theme: string): FrenchTask =>
  task(`${week}-course-${slot}`, 'course', 90, `TV5MONDE B1: two video series on ${theme}`, {
    resource: 'tv5-b1', url: `${TV5}/b1-intermediaire`,
    detail: 'Pick series on the theme from the B1 catalog. Watch once without the transcript and answer; then read the transcript and replay the parts you missed. Summarize one video aloud in five sentences.',
  });

const b1Grammar: Record<number, [string, string]> = {
  18: ['Telling a story in the past: passé composé, imparfait and plus-que-parfait', `${tex('Narration', 'tap8')} · ${tex('Plus-que-parfait', 'tap9')}. Then write the story of your first week at work using all three tenses.`],
  19: ['Relative pronouns: qui, que, où, dont, ce qui, ce que', `${tex('qui and que', 'pror1')} · ${tex('ce qui and ce que', 'pror2')} · ${tex('dont, où, lequel', 'pror3')}. Describe three tools you use at work with a relative clause each.`],
  20: ['The subjunctive: forms and the most common triggers', `${tex('Regular forms', 'tas1')} · ${tex('Irregular forms', 'tas2')} · ${tex('Will, emotion, desire', 'tas4')}. Write ten sentences starting *Je voudrais que…* or *Il faut que…*.`],
  21: ['Conjunctions that take the subjunctive, and how to avoid it', `${tex('Conjunctions with the subjunctive', 'tas5')} · ${tex('Ways to avoid the subjunctive', 'tas8')}. Bien que, pour que, avant que: three sentences each about your projects.`],
  22: ['The conditional and si clauses: polite requests and hypotheses', `${tex('Conditional', 'tac1')} · ${tex('Past conditional', 'tac2')} · ${tex('Si clauses', 'tac3')}. Write the interview answer "What would you change in your last project?"`],
  23: ['Connecting ideas for an argument: car, pourtant, cependant, donc', `${tex('Coordinating conjunctions', 'con2')} · ${tex('Subordinating conjunctions', 'con3')}. Rewrite last week\'s essay using six different connectors.`],
  24: ['Two object pronouns in one sentence: je le lui ai dit', `${tex('Order of object pronouns', 'pro9')} · ${tex('y', 'pro6')} · ${tex('en', 'pro7')}. Say ten sentences about sending, giving and explaining things to colleagues.`],
  25: ['Reported speech, the passive and the present participle', `${tex('Reported speech in the past', 'tad2')} · ${tex('Active vs passive', 'tav1')} · ${tex('Present participle', 'vpp1')}. Report what a client told you about a bug.`],
  26: ['Your ten most frequent mistakes', 'Go back through your coach corrections and exchange notes. List the ten mistakes you make most, look each one up in Tex\'s French Grammar, and write two correct sentences for each.'],
};
const grammarTask = (week: string, n: number): FrenchTask => {
  const [title, how] = b1Grammar[n];
  return task(`${week}-grammar`, 'course', 100, `Grammar: ${title}`, { resource: 'tex-grammar', detail: how });
};

const delfEssay = (week: string, minutes: number, topic: string): FrenchTask =>
  task(`${week}-write`, 'write', minutes, `DELF B1 writing: ${topic} (at least 160 words, 45 minutes)`, {
    detail: 'Time yourself: 45 minutes, no dictionary for the first draft. Give your opinion, two arguments with examples, and a conclusion. Paste it into **Coach → Correct my writing** at level B1 to get the **DELF B1 estimate**, then rewrite it.',
  });

function b1Week(n: number): PlanUnit {
  const w = weekId(n);
  const tasks: FrenchTask[] = [anki(w, 'b1')];
  const mock = { 20: 'mock-b1-1', 24: 'mock-b1-2' } as Record<number, string>;

  if (n === 18) tasks.push(
    task(`${w}-course-1`, 'course', 90, 'Read the DELF B1 candidate handbook, then one TV5MONDE B1 series', {
      resource: 'fei-delf-b1', url: `${FEI}/document/manuel-candidat-delf-b1`,
      detail: 'Learn the four parts, the timing and the pass mark (50/100, at least 5/25 in each skill). Look at the DELF fit in the progress panel and put its registration dates in your calendar. Spend the rest on one TV5MONDE B1 series.',
    }),
    tv5B1(w, 2, 'work and the workplace'),
  );
  else if (mock[n]) tasks.push(task(`${w}-mock`, 'mock', 180, n === 20 ? 'Official DELF B1 sample 1, as a diagnostic' : 'Official DELF B1 sample 2, under full exam conditions', {
    mockId: mock[n],
    detail: n === 20
      ? 'Do listening, reading and writing in one sitting with the timings. Do the speaking part with the coach or a partner. Mark it with the key and grids, and log the scores. It shows which skill needs the most work in weeks 21–23.'
      : 'One sitting, real timings, no pausing the audio. Speaking with a partner or the DELF voice prompt. Log the scores: the weakest two skills are what the final week redoes.',
  }));
  else if (n === 26) tasks.push(
    task(`${w}-mock`, 'mock', 150, 'Final mock: redo your two weakest skills', { mockId: 'mock-b1-final',
      detail: 'Use your sample 2 scores to choose. Sit those two parts under exam timing, mark them with the grids, and log all four scores.' }),
    task(`${w}-checkpoint`, 'checkpoint', 30, 'End-of-B1 checkpoint: rate yourself', { checkpointId: 'cd-b1',
      detail: 'Rate each statement next to your final mock. Then copy your marks for Claude and plan the next step: the DELF session that fits, or B2.' }),
  );
  else {
    const courses: Record<number, FrenchTask[]> = {
      19: [mieuxTask(w, 1, 0), tv5B1(w, 2, 'technology')],
      21: [mieuxTask(w, 1, 1), tv5B1(w, 2, 'society and daily life')],
      22: [mieuxTask(w, 1, 2), tv5B1(w, 2, 'work and careers')],
      23: [mieuxTask(w, 1, 3), tv5B1(w, 2, 'the environment or health')],
      25: [tv5B1(w, 1, 'technology and the economy'), tv5B1(w, 2, 'news and current events')],
    };
    tasks.push(...courses[n]);
  }

  tasks.push(grammarTask(w, n));

  const linkedin = n <= 20 ? 'java' : n <= 23 ? 'agile' : 'cloud';
  tasks.push(
    jffTask(w, 1, 80),
    n % 2 === 0 ? easyTask(w, 2, 80, true) : task(`${w}-listen-2`, 'listen', 80, 'InnerFrench: two podcast episodes', {
      resource: 'innerfrench', url: 'https://innerfrench.com/podcast/',
      detail: 'Pick topics you care about from the archive. Listen once without the transcript while walking or commuting, then once with it at your desk. Say aloud whether you agree with the host, and why, in a minute.',
    }),
    linkedinTask(w, 3, 80, linkedin),
  );

  const speaking: Record<number, [string, FrenchTask]> = {
    18: ['why you are learning French and what you want from it', rolePlay(w, 50, 'DELF B1 speaking, part 2: interaction')],
    19: ['a misunderstanding you once had with someone from another culture', voice(w, 50, 'Conversation partner', 'Ask it to raise the level to B1 and to push you to explain your opinions.')],
    20: ['how the mock felt, and what you will change', voice(w, 50, 'DELF B1 speaking simulation', 'If you already did the mock\'s speaking with a partner, use this as a second try on new topics.')],
    21: ['a decision you made at work and why', rolePlay(w, 50, 'DELF B1 speaking, part 2: interaction', ' Ask for a new scenario each time.')],
    22: ['the job you want and why', rolePlay(w, 50, 'Job interview for a French-speaking track', ' Prepare answers to "Why this company?" and "Tell me about a project" first.')],
    23: ['a project you are proud of', rolePlay(w, 50, 'Job interview for a French-speaking track', ' Answer for about two minutes each time, without notes.')],
    24: ['a news story and what you think of it', voice(w, 50, 'DELF B1 speaking simulation', 'Use it for the mock\'s speaking part if you have no partner.')],
    25: ['a production bug you once fixed', rolePlay(w, 50, 'Explain a bug to a client', ' Then do *Daily standup update* at B1 level in the same session.')],
    26: ['what six months of French changed for you', voice(w, 50, 'DELF B1 speaking simulation', 'One last full run. Compare its score with sample 2.')],
  };
  const [topic, second] = speaking[n];
  tasks.push(exchange(w, 50, topic), second);

  const essays: Record<number, string> = {
    18: 'should companies let people work from home?',
    19: 'is it better to live in a big city or a small town?',
    20: 'rewrite the mock essay with the key and the grid',
    21: 'should everyone learn a second foreign language at school?',
    22: 'are social networks good for friendship?',
    23: 'would you accept a better-paid job far from your family?',
    24: 'rewrite the mock essay with the key and the grid',
    25: 'should artificial intelligence write code instead of developers?',
    26: 'is it worth learning a new language as an adult?',
  };
  tasks.push(n === 20 || n === 24
    ? task(`${w}-write`, 'write', 80, 'Rewrite your mock essay', { detail: 'Use the marking key and the writing grid. Fix every error, then make it more natural. Paste it into **Coach → Correct my writing** at level B1 and compare the estimate with your mock mark.' })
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
