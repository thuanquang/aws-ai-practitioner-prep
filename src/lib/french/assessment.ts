import type { Checkpoint, DelfSession, MockExam } from './types';

/**
 * Can-do checkpoints. CEFR statements are our own short paraphrase of the Council of Europe
 * self-assessment grid, plus workplace statements for a French-speaking tech role.
 */
export const checkpoints: Checkpoint[] = [
  { id: 'cd-trial', title: 'Trial check: keep going?', day: 14,
    summary: 'Not a level test. It checks that the sounds are in place and that 90 minutes a day fits your life. If most answers are "Yes" and Chi\'s answers still point to French, step up to 2 hours a day.',
    statements: [
      { id: 'trial-read-aloud', skill: 'pronunciation', text: 'I can read a new French word aloud and mostly get its silent letters and nasal vowels right.', requires: ['r-silent', 'vowels-nasal'] },
      { id: 'trial-hear-vowels', skill: 'listening', text: 'I can hear the difference between *tu* and *tout*, and between *vent*, *vont* and *vin*.', requires: ['vowels-oral', 'vowels-nasal'] },
      { id: 'trial-greet', skill: 'speaking', text: 'I can greet someone, give my name and age, and say where I am from and what I do.', requires: ['greetings', 'sappeler', 'numbers-0-69', 'places-au-en', 'jobs'] },
      { id: 'trial-spell', skill: 'speaking', text: 'I can spell my name and say my phone number in French, in pairs.', requires: ['alphabet', 'phone-numbers'] },
      { id: 'trial-routine', skill: 'tools', text: 'I studied on at least 10 of the 14 days, Anki included, and I could keep doing it.' },
    ] },
  { id: 'cd-a1', title: 'End of A1', day: 56,
    summary: 'Rate yourself honestly. "With help" means you can do it if the other person speaks slowly, repeats or helps you. Anything still at "Not yet" goes into your A2 weeks.',
    statements: [
      { id: 'a1-listen', skill: 'listening', text: 'I understand familiar words and very basic phrases about me, my family and my surroundings when people speak slowly and clearly.' },
      { id: 'a1-read', skill: 'reading', text: 'I understand familiar names, words and very simple sentences on signs, posters and forms.' },
      { id: 'a1-numbers', skill: 'listening', text: 'I understand prices, phone numbers, dates and times when they are said slowly.', requires: ['numbers-70-up', 'phone-numbers', 'dates', 'time'] },
      { id: 'a1-interact', skill: 'speaking', text: 'I can have a simple exchange if the other person speaks slowly and helps, and ask and answer simple questions on very familiar topics.', requires: ['questions-basic', 'est-ce-que'] },
      { id: 'a1-describe', skill: 'speaking', text: 'I can describe where I live, what I do and the people I know in simple phrases.', requires: ['home', 'jobs', 'family'] },
      { id: 'a1-write', skill: 'writing', text: 'I can write a short, simple message and fill in a form with my personal details.' },
      { id: 'a1-work-intro', skill: 'speaking', text: 'I can introduce myself at work for 60 seconds without reading.', requires: ['self-intro-work'] },
      { id: 'a1-work-yesterday', skill: 'speaking', text: 'I can say what I did yesterday at work in three or four simple sentences.', requires: ['passe-compose'] },
    ] },
  { id: 'cd-a2', title: 'End of A2', day: 119,
    summary: 'Pair this with your DELF A2 sample score. A "Not yet" here becomes a priority in the first B1 weeks.',
    statements: [
      { id: 'a2-listen', skill: 'listening', text: 'I catch the main point of short, clear messages and announcements, and follow everyday phrases about work, shopping and my area.' },
      { id: 'a2-read', skill: 'reading', text: 'I can find specific information in everyday texts such as ads, menus and timetables, and understand short personal emails.' },
      { id: 'a2-interact', skill: 'speaking', text: 'I can handle short social exchanges and simple routine tasks that need a direct exchange of information.' },
      { id: 'a2-describe', skill: 'speaking', text: 'I can describe my education, my background and my current job in a series of simple sentences.', requires: ['studies', 'passe-compose', 'imparfait'] },
      { id: 'a2-write', skill: 'writing', text: 'I can write a short, simple email or note, for example to thank someone or explain a delay.' },
      { id: 'a2-work-standup', skill: 'speaking', text: 'I can give a one-minute standup update: what I did, what I will do, and what is blocking me.', requires: ['tech-work', 'passe-compose', 'futur-proche'] },
      { id: 'a2-work-ticket', skill: 'listening', text: 'I can follow a slow, clear explanation of a ticket and ask questions to check I understood.' },
    ] },
  { id: 'cd-b1', title: 'End of B1', day: 182,
    summary: 'The finish line. Mostly "Yes", plus a passing official sample, means you can say "B1" in an interview and mean it.',
    statements: [
      { id: 'b1-listen', skill: 'listening', text: 'I understand the main points of clear standard speech on familiar topics at work, and of many radio or video reports when the speech is fairly slow and clear.' },
      { id: 'b1-read', skill: 'reading', text: 'I understand texts written mostly in everyday or job-related language, and descriptions of events, feelings and wishes in personal messages.' },
      { id: 'b1-interact', skill: 'speaking', text: 'I can join a conversation on a familiar topic without preparing, and handle most situations that come up when traveling.' },
      { id: 'b1-narrate', skill: 'speaking', text: 'I can connect sentences to describe experiences, events, hopes and plans, give reasons for my opinions, and tell a story.', requires: ['pc-vs-imparfait', 'plus-que-parfait', 'connectors', 'conditional'] },
      { id: 'b1-write', skill: 'writing', text: 'I can write simple connected text on familiar topics, and emails describing experiences and impressions.' },
      { id: 'b1-work-bug', skill: 'speaking', text: 'I can explain a bug, its impact and my fix to a French-speaking colleague.', requires: ['tech-work', 'passe-compose'] },
      { id: 'b1-work-interview', skill: 'speaking', text: 'I can answer "Why Capgemini?" and "Tell me about a project" in French for about two minutes each.' },
      { id: 'b1-exam', skill: 'exam', text: 'I scored at least 50/100, with at least 5/25 in every skill, on an official DELF B1 sample under exam timing.', requires: ['delf-format'] },
    ] },
];

const fei = 'https://www.france-education-international.fr';

export const mockExams: MockExam[] = [
  { id: 'mock-a1', title: 'Official DELF A1 sample', level: 'A1',
    summary: 'End of A1, on day 55: the first objective check, so the A1 checkpoint is not only a feeling. Listening (about 20 min), reading (30 min) and writing (30 min) in one sitting. The speaking part (10 minutes of preparation, then 5–7 minutes) comes on day 56 with the coach or a partner. Mark it with the key and the grids.',
    documents: [
      { title: 'Candidate paper (listening, reading, writing)', url: `${fei}/document/delf-dalf-a1-tp-candidat-coll-sujet-demo` },
      { title: 'Marking key', url: `${fei}/document/delf-dalf-a1-tp-correcteur-sujet-demo` },
      { title: 'Listening transcript', url: `${fei}/document/delf-dalf-a1-tp-surveillant-sujet-demo` },
      { title: 'Speaking: candidate paper', url: `${fei}/document/delf-dalf-a1-tp-candidat-ind-sujet-demo` },
      { title: 'Speaking: examiner guide', url: `${fei}/document/delf-dalf-a1-tp-examinateur-sujet-demo0` },
      { title: 'Writing grid', url: `${fei}/document/grille-pe-a1` },
      { title: 'Speaking grid', url: `${fei}/document/grille-po-a1` },
      { title: 'Sample page with the listening audio', url: `${fei}/diplome/delf-tout-public/niveau-a1/exemples-sujets` },
    ] },
  { id: 'mock-a2', title: 'Official DELF A2 sample', level: 'A2',
    summary: 'End of A2. Sit the listening, reading and writing parts in one go with a timer, then do the speaking part with the coach or a partner. Mark writing and speaking with the official grids.',
    documents: [
      { title: 'Candidate paper (listening, reading, writing)', url: `${fei}/document/delf-a2-tp-candidat-coll-exemple10` },
      { title: 'Marking key', url: `${fei}/document/delf-a2-tp-correcteur-coll-exemple1` },
      { title: 'Listening transcript', url: `${fei}/document/delf-a2-tp-surveillant-coll-exemple1` },
      { title: 'Speaking: candidate paper', url: `${fei}/document/delf-a2-tp-candidat-ind` },
      { title: 'Speaking: examiner guide', url: `${fei}/document/delf-a2-tp-examinateur-ind` },
      { title: 'Writing grid', url: `${fei}/document/grille-pe-a2` },
      { title: 'Speaking grid', url: `${fei}/document/grille-po-a2` },
      { title: 'Sample page with the listening audio', url: `${fei}/diplome/delf-tout-public/niveau-a2/exemples-sujets` },
    ] },
  { id: 'mock-b1-1', title: 'Official DELF B1 sample 1', level: 'B1',
    summary: 'Week 20, as a diagnostic. Group tests take 1 h 55: listening 25 min, reading 45 min, writing 45 min (at least 160 words). Speaking is 15 minutes plus 10 minutes of preparation.',
    documents: [
      { title: 'Candidate paper (listening, reading, writing)', url: `${fei}/document/delf-b1-tp-candidat-coll-exemple1` },
      { title: 'Marking key', url: `${fei}/document/delf-b1-tp-correcteur-coll-exemple1` },
      { title: 'Listening transcript', url: `${fei}/document/delf-b1-tp-surveillant-coll-exemple1` },
      { title: 'Speaking: candidate paper', url: `${fei}/document/delf-b1-tp-candidat-ind0` },
      { title: 'Writing grid', url: `${fei}/document/grille-pe-b1` },
      { title: 'Speaking grid', url: `${fei}/document/grille-po-b1` },
      { title: 'Sample page with the listening audio', url: `${fei}/diplome/delf-tout-public/niveau-b1/exemples-sujets` },
    ] },
  { id: 'mock-b1-2', title: 'Official DELF B1 sample 2', level: 'B1',
    summary: 'Week 24, under full exam conditions. The second sample uses the other listening and reading format in use; the page says neither format favors candidates.',
    documents: [
      { title: 'Candidate paper (listening, reading, writing)', url: `${fei}/document/delf-b1-tp-candidat-coll-exemple2` },
      { title: 'Marking key', url: `${fei}/document/delf-b1-tp-correcteur-coll-exemple2` },
      { title: 'Listening transcript', url: `${fei}/document/delf-b1-tp-surveillant-coll-exemple2` },
      { title: 'Speaking: examiner guide', url: `${fei}/document/delf-b1-tp-examinateur-ind` },
      { title: 'Writing grid', url: `${fei}/document/grille-pe-b1` },
      { title: 'Speaking grid', url: `${fei}/document/grille-po-b1` },
      { title: 'Sample page with the listening audio', url: `${fei}/diplome/delf-tout-public/niveau-b1/exemples-sujets` },
    ] },
  { id: 'mock-b1-final', title: 'Final mock: your two weakest skills', level: 'B1',
    summary: 'Week 26. Your two weakest skills from sample 2, on a paper you have not seen: the official DELF B1 junior/scolaire Exemple 1, which has the same parts and timings as the adult exam. Log all four scores, reusing the sample 2 score for skills you did not redo.',
    documents: [
      { title: 'DELF B1 junior/scolaire samples: Exemple 1 papers, key and audio', url: `${fei}/es/node/324` },
      { title: 'Writing grid', url: `${fei}/document/grille-pe-b1` },
      { title: 'Speaking grid', url: `${fei}/document/grille-po-b1` },
      { title: 'TV5MONDE TCF practice', url: 'https://apprendre.tv5monde.com/fr/tcf' },
    ] },
];
export const mockById = new Map(mockExams.map(mock => [mock.id, mock]));

/** Ho Chi Minh City DELF B1 sessions for 2027, from the Institut français du Vietnam (checked 2026-12-02). */
export const delfSessions: DelfSession[] = [
  { exam: '2027-03-14', registrationOpens: '2027-02-15', registrationCloses: '2027-02-26', center: 'Khoa tiếng Pháp, ĐH Sư phạm TP.HCM' },
  { exam: '2027-05-16', registrationOpens: '2027-04-19', registrationCloses: '2027-04-30', center: 'Khoa tiếng Pháp, ĐH Sư phạm TP.HCM' },
  { exam: '2027-07-18', registrationOpens: '2027-06-21', registrationCloses: '2027-07-02', center: 'Khoa tiếng Pháp, ĐH Sư phạm TP.HCM' },
  { exam: '2027-09-12', registrationOpens: '2027-08-16', registrationCloses: '2027-08-27', center: 'IDECAF' },
  { exam: '2027-11-14', registrationOpens: '2027-10-18', registrationCloses: '2027-10-29', center: 'Khoa tiếng Pháp, ĐH Sư phạm TP.HCM' },
];
export const DELF_INFO_URL = 'https://ifv.vn/bang-delf-dalf/';
export const DELF_B1_FEE = '2,400,000 VND';
