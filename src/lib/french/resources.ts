import type { FrenchResource, Skill } from './types';

/** Checked on 2026-12-02. Tasks link deeper (a module, unit, episode or playlist) where the site allows it. */
export const resources: FrenchResource[] = [
  // Vocabulary
  { id: 'anki', title: 'Anki', url: 'https://apps.ankiweb.net/', skill: 'vocabulary', levels: ['A1', 'A2', 'B1'],
    cost: 'Free on desktop, Android (AnkiDroid) and the web; the iPhone app is paid.',
    detail: 'Spaced repetition: it shows each card just before you would forget it. Import shared decks with the desktop app, then review anywhere through free AnkiWeb sync.' },
  { id: 'anki-5000', title: 'Anki deck: 5000 most frequent French words', url: 'https://ankiweb.net/shared/info/893324022', skill: 'vocabulary', levels: ['A1', 'A2', 'B1'],
    cost: 'Free shared deck (part 2: deck 1543609595).',
    detail: 'The core vocabulary deck, in frequency order, with IPA, example sentences and audio. The audio sounds synthetic; check doubtful words on Forvo or YouGlish.' },
  { id: 'anki-tatoeba', title: 'Anki deck: Tatoeba French sentences with audio', url: 'https://ankiweb.net/shared/info/1373615545', skill: 'vocabulary', levels: ['A1', 'A2', 'B1'],
    cost: 'Free shared deck.',
    detail: 'About 8,000 short sentences ordered by difficulty, recorded by volunteers. Optional extra: the plan no longer schedules it, because its reviews took the time that speaking needs.' },
  { id: 'anki-sounds', title: 'Anki deck: 38 elemental sounds of French', url: 'https://ankiweb.net/shared/info/1366502789', skill: 'pronunciation', levels: ['A1'],
    cost: 'Free shared deck.',
    detail: 'One card per French sound, for the trial weeks. Retire it once the sounds feel automatic.' },

  // Main courses
  { id: 'tv5-premiere-classe', title: 'TV5MONDE: Première classe', url: 'https://apprendre.tv5monde.com/fr/exercices/premiere-classe', skill: 'listening', levels: ['A1'],
    cost: 'Free, no ads. An account is optional and only saves your progress.',
    detail: 'The A1 spine: 7 themed modules of short videos with exercises and transcripts, including one on work. The free TV5MONDE EDU phone app can show instructions in Vietnamese.' },
  { id: 'tv5-a1', title: 'TV5MONDE: A1 exercises', url: 'https://apprendre.tv5monde.com/fr/exercices/a1-debutant', skill: 'listening', levels: ['A1'],
    cost: 'Free. Each video series stays online until a date shown on its page.',
    detail: 'Hundreds of short video-based series at A1. Use them for extra practice on a theme you found hard.' },
  { id: 'tv5-a2', title: 'TV5MONDE: A2 exercises', url: 'https://apprendre.tv5monde.com/fr/exercices/a2-elementaire', skill: 'listening', levels: ['A2'],
    cost: 'Free.', detail: 'The A2 catalog of video series. Pick topics you care about; work and daily life first.' },
  { id: 'tv5-b1', title: 'TV5MONDE: B1 exercises', url: 'https://apprendre.tv5monde.com/fr/exercices/b1-intermediaire', skill: 'listening', levels: ['B1'],
    cost: 'Free.', detail: 'The B1 catalog: news, society and work topics at normal speed, with transcripts.' },
  { id: 'tv5-grammaire-a2', title: 'TV5MONDE: La grammaire en A2', url: 'https://apprendre.tv5monde.com/fr/exercices/la-grammaire-en-a2', skill: 'grammar', levels: ['A2'],
    cost: 'Free.', detail: 'Short grammar modules built around video clips, including the passé composé against the imparfait.' },
  { id: 'tv5-mieux', title: 'TV5MONDE: Mieux se comprendre', url: 'https://apprendre.tv5monde.com/fr/exercices/mieux-se-comprendre', skill: 'listening', levels: ['B1'],
    cost: 'Free.', detail: 'Four B1 modules on intercultural communication: misunderstandings, culture, and working with people from elsewhere. Close to what a Vietnamese engineer with French clients lives every day.' },
  { id: 'lawless-beginners', title: 'Lawless French: French for Beginners', url: 'https://www.lawlessfrench.com/learn-french/french-for-beginners/', skill: 'grammar', levels: ['A1', 'A2'],
    cost: 'Free. Its quizzes link to Kwiziq, which is limited without paying; you do not need them.',
    detail: 'A 30-unit grammar and vocabulary path explained in English, with audio. Units 1–15 run alongside A1, units 16–30 alongside A2.' },
  { id: 'lawless-pronunciation', title: 'Lawless French: pronunciation', url: 'https://www.lawlessfrench.com/pronunciation/', skill: 'pronunciation', levels: ['A1'],
    cost: 'Free.', detail: 'Short pronunciation lessons with sound files, sorted by level. The trial weeks use the A1 ones.' },
  { id: 'francais-interactif', title: 'Français Interactif (UT Austin)', url: 'https://www.laits.utexas.edu/fi/', skill: 'grammar', levels: ['A1', 'A2'],
    cost: 'Free and openly licensed.',
    detail: 'A full first-year university course with videos of native speakers, vocabulary audio and Tex\'s French Grammar. It is the A2 spine.' },
  { id: 'tex-grammar', title: 'Tex\'s French Grammar', url: 'https://utexas.pressbooks.pub/texfrenchgrammar/', skill: 'grammar', levels: ['A1', 'A2', 'B1'],
    cost: 'Free.', detail: 'A clear grammar reference with dialogues and self-checks. Look up anything a lesson leaves unclear.' },

  // Listening
  { id: 'rfi-voisins', title: 'RFI: Les voisins du 12 bis (French–English)', url: 'https://francaisfacile.rfi.fr/fr/podcasts/les-voisins-du-12-bis-en-fran%C3%A7ais-anglais/', skill: 'listening', levels: ['A1'],
    cost: 'Free.', detail: 'A comic audio series for beginners, each episode about 8 minutes, explained in English.' },
  { id: 'rfi-parlez-vi', title: 'RFI: Học tiếng Pháp với "Parlez-vous Paris?" (French–Vietnamese)', url: 'https://francaisfacile.rfi.fr/fr/podcasts/h%E1%BB%8Dc-ti%E1%BA%BFng-ph%C3%A1p-v%E1%BB%9Bi-parlez-vous-paris/', skill: 'listening', levels: ['B1'],
    cost: 'Free. The exercises appear only after accepting RFI\'s advertising cookies.', detail: 'Street interviews in Paris at B1 level (RFI labels its exercises "niveau B1"), explained in Vietnamese. Not scheduled; an optional extra in the B1 weeks when a Vietnamese explanation helps.' },
  { id: 'rfi-jff', title: 'RFI: Journal en français facile', url: 'https://francaisfacile.rfi.fr/fr/podcasts/journal-en-fran%C3%A7ais-facile/', skill: 'listening', levels: ['A2', 'B1'],
    cost: 'Free, with a transcript for every episode.', detail: 'Ten minutes of world news in simple French, Monday to Friday. The daily B1 listening habit.' },
  { id: 'easy-french', title: 'Easy French (YouTube)', url: 'https://www.youtube.com/@EasyFrench', skill: 'listening', levels: ['A1', 'A2', 'B1'],
    cost: 'Free videos with French and English subtitles. Interactive transcripts are for paying members; you do not need them.',
    detail: 'Street interviews with real people, sorted into A1, A2–B1 and B1 playlists.' },
  { id: 'fci', title: 'French Comprehensible Input (YouTube)', url: 'https://www.youtube.com/@FrenchComprehensibleInput', skill: 'listening', levels: ['A1', 'A2'],
    cost: 'Free.', detail: 'Slow, clear French with drawings and gestures, so you understand without translating. New videos daily, sorted by level.' },
  { id: 'alice-ayel', title: 'Alice Ayel (YouTube)', url: 'https://www.youtube.com/@aliceayel', skill: 'listening', levels: ['A1', 'A2'],
    cost: 'Free.', detail: 'Story-based comprehensible input for real beginners, starting with the series "Marie et Médor à Paris".' },
  { id: 'innerfrench', title: 'InnerFrench podcast (archive)', url: 'https://innerfrench.com/podcast/', skill: 'listening', levels: ['B1'],
    cost: 'Free episodes. The podcast ended in September 2026; the archive of about 200 episodes remains.',
    detail: 'Clear, slightly slowed French on society and culture. A B1 stretch for long listening.' },
  { id: 'linkedin-fr', title: 'LinkedIn Learning in French', url: 'https://www.linkedin.com/learning/', skill: 'listening', levels: ['A2', 'B1'],
    cost: 'You already have it.',
    detail: 'Switch the content language to French (Me → Language on desktop) and watch tech courses you already understand, with the transcript tab open. For example "L\'essentiel de Java" or the agile learning path.' },

  // Speaking and writing
  { id: 'tandem', title: 'Tandem', url: 'https://tandem.net/en', skill: 'speaking', levels: ['A1', 'A2', 'B1'],
    cost: 'Free tier: 10 new conversations a day, text, voice and video.', detail: 'Language exchange with French speakers who want to practice English or Vietnamese.' },
  { id: 'hellotalk', title: 'HelloTalk', url: 'https://www.hellotalk.com/', skill: 'speaking', levels: ['A1', 'A2', 'B1'],
    cost: 'Free tier: unlimited text and voice messages, daily limits on new partners and translations.', detail: 'Language exchange by voice messages and text, with native speakers correcting each other.' },

  // Exam
  { id: 'fei-delf-b1', title: 'DELF B1 (France Éducation International)', url: 'https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b1', skill: 'exam', levels: ['B1'],
    cost: 'Free information and official sample papers with audio and marking grids.', detail: 'The exam format, scoring and official samples used by the mock exams.' },
  { id: 'tv5-tcf', title: 'TV5MONDE: TCF practice', url: 'https://apprendre.tv5monde.com/fr/tcf', skill: 'exam', levels: ['A2', 'B1'],
    cost: 'Free.', detail: 'Timed listening and reading questions for the TCF, a different French test. Good extra practice for DELF listening and reading.' },
  { id: 'coe-grid', title: 'CEFR self-assessment grid (Council of Europe)', url: 'https://www.coe.int/en/web/common-european-framework-reference-languages/table-2-cefr-3.3-common-reference-levels-self-assessment-grid', skill: 'exam', levels: ['A1', 'A2', 'B1'],
    cost: 'Free.', detail: 'The official descriptions of each level and skill. The can-do checkpoints paraphrase it.' },

  // Reading
  { id: 'lingua-reading', title: 'Lingua.com: French reading texts', url: 'https://lingua.com/french/reading/', skill: 'reading', levels: ['A2', 'B1'],
    cost: 'Free without an account for 14 texts at A2 and 14 at B1; the audio and the other texts need Premium.',
    detail: 'Short graded texts of 90 to 360 words with five questions each. One a week from week 9.' },

  // Tools
  { id: 'youglish', title: 'YouGlish French', url: 'https://youglish.com/french', skill: 'tools', levels: ['A1', 'A2', 'B1'],
    cost: 'Free.', detail: 'Type a word or phrase and hear it in real YouTube videos. Filter the accent to France.' },
  { id: 'forvo', title: 'Forvo', url: 'https://forvo.com/languages/fr/', skill: 'tools', levels: ['A1', 'A2', 'B1'],
    cost: 'Free to listen.', detail: 'Single words recorded by native speakers. Use it when Anki audio sounds wrong.' },
  { id: 'wordreference', title: 'WordReference French–English', url: 'https://www.wordreference.com/fren/', skill: 'tools', levels: ['A1', 'A2', 'B1'],
    cost: 'Free.', detail: 'The dictionary to keep open. Its forums answer usage questions that dictionaries skip.' },
  { id: 'reverso', title: 'Reverso Context', url: 'https://context.reverso.net/translation/french-english/', skill: 'tools', levels: ['A2', 'B1'],
    cost: 'Free with ads and limits.', detail: 'Shows a word or phrase in real translated sentences. Useful for "how do people actually say this at work?"' },
  { id: 'conjugueur', title: 'Le Conjugueur', url: 'https://leconjugueur.lefigaro.fr/', skill: 'tools', levels: ['A1', 'A2', 'B1'],
    cost: 'Free.', detail: 'Every tense of every verb. Look up a verb once, then make an Anki card for the forms you need.' },
];
export const resourceById = new Map(resources.map(resource => [resource.id, resource]));

export const skillLabels: Record<Skill, string> = {
  vocabulary: 'Vocabulary', pronunciation: 'Pronunciation', grammar: 'Courses and grammar', listening: 'Listening and video courses',
  reading: 'Reading', speaking: 'Speaking partners', writing: 'Writing', exam: 'Exam and levels', tools: 'Tools',
};

/** Resources a plan might suggest, and why this one doesn't. */
export const notUsed: { title: string; reason: string }[] = [
  { title: 'FUN MOOC "Vivre en France" A1/A2/B1 and "Travailler en France"', reason: 'Archived. Enrollment closed at the end of 2023 and the course pages are gone, though older articles still recommend them.' },
  { title: 'Paid tutors (iTalki, Preply)', reason: 'Left out by choice: speaking comes from free exchanges, the coach and voice assistants.' },
  { title: 'Kwiziq Premium', reason: 'Its free tier is 10 quizzes a month. Lawless French covers the same grammar for free.' },
  { title: 'Duolingo as a main course', reason: 'Fine as a 10-minute warm-up, but it does not build B1 listening or speaking in six months.' },
  { title: 'Refold French deck and Glossika-based decks', reason: 'Refold\'s deck is paid, and the Glossika decks are copies of a paid product.' },
  { title: 'Easy French membership', reason: 'The videos and subtitles are free; the paid transcripts are not needed.' },
  { title: 'French in Action (Annenberg Learner)', reason: 'The streaming site closed in 2026.' },
];
