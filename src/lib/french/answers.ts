import type { CoachLevel } from './coach';

/**
 * The eight interview answers the learner builds from week 3 and keeps until the interview.
 * Each one grows: a short A1 version, then sentences added at A2 and at B1. The French is a model to
 * adapt; anything in [brackets] is a fact the learner replaces with their own.
 */
export type InterviewAnswer = {
  id: string;
  question: string;
  english: string;
  /** The plan week that introduces it. */
  week: number;
  /** The first version, at the level of its week. */
  start: { level: 'A1' | 'A2'; text: string };
  /** What to add later. */
  more: { level: 'A2' | 'B1'; text: string }[];
  tip: string;
};

export const interviewAnswers: InterviewAnswer[] = [
  { id: 'intro', week: 3, question: 'Pouvez-vous vous présenter ?', english: 'Can you introduce yourself?',
    start: { level: 'A1', text: 'Bonjour, je m\'appelle [prénom]. J\'habite à Hô Chi Minh-Ville. J\'ai un diplôme en génie logiciel. J\'enseigne l\'anglais. Je parle vietnamien et anglais, et j\'apprends le français.' },
    more: [
      { level: 'A2', text: 'J\'ai étudié le génie logiciel, puis j\'ai commencé à enseigner l\'anglais. Maintenant, je voudrais travailler dans l\'informatique.' },
      { level: 'B1', text: 'Ce qui m\'intéresse, c\'est de travailler avec des clients francophones. Mon expérience de l\'enseignement m\'aide à expliquer clairement des choses techniques.' },
    ],
    tip: 'Stop after the last sentence. A short introduction that ends cleanly beats a long one that trails off.' },
  { id: 'job', week: 4, question: 'Que faites-vous dans la vie ?', english: 'What do you do for a living?',
    start: { level: 'A1', text: 'J\'enseigne l\'anglais. Je travaille avec [des adultes]. Je prépare mes cours, je parle avec mes élèves et je corrige leurs exercices. J\'aime beaucoup expliquer.' },
    more: [
      { level: 'A2', text: 'Je fais ce travail depuis [deux ans]. J\'ai appris à écouter les gens et à parler simplement.' },
      { level: 'B1', text: 'Même si ce n\'est pas un métier technique, il m\'a appris à m\'adapter à chaque personne, et c\'est utile avec des clients.' },
    ],
    tip: 'Say what you do in verbs, not only your job title: verbs give the interviewer something to ask about.' },
  { id: 'french', week: 5, question: 'Pourquoi apprenez-vous le français ?', english: 'Why are you learning French?',
    start: { level: 'A1', text: 'J\'apprends le français parce que je voudrais travailler avec des clients français. J\'aime les langues. J\'étudie deux heures par jour. C\'est difficile, mais j\'adore ça.' },
    more: [
      { level: 'A2', text: 'J\'ai commencé en décembre 2026. Au début, je ne comprenais rien, mais maintenant je peux avoir une conversation simple.' },
      { level: 'B1', text: 'Peu d\'ingénieurs parlent français au Vietnam. Je pense donc que cette langue peut m\'ouvrir des portes, et je compte passer le DELF B1.' },
    ],
    tip: 'This question is almost certain. Have one personal reason and one professional reason.' },
  { id: 'studies', week: 6, question: 'Quelle est votre formation ?', english: 'What did you study?',
    start: { level: 'A1', text: 'J\'ai un diplôme en génie logiciel de [université]. Je connais les bases de [Java] et de [SQL]. En ce moment, je fais des exercices de programmation à la maison.' },
    more: [
      { level: 'A2', text: 'J\'ai étudié pendant [quatre ans]. Ma matière préférée était [les bases de données]. J\'ai aussi fait un projet en équipe.' },
      { level: 'B1', text: 'Comme je n\'ai pas travaillé dans l\'informatique tout de suite, je révise régulièrement pour rester à niveau.' },
    ],
    tip: 'Formation means education or training, not "formation". Name only technologies you can answer a question about.' },
  { id: 'company', week: 7, question: 'Pourquoi voulez-vous travailler chez nous ?', english: 'Why do you want to work here?',
    start: { level: 'A1', text: 'Je voudrais travailler chez [Capgemini] parce que c\'est une grande entreprise internationale. Vos équipes travaillent avec des clients français. Je voudrais parler français au travail et apprendre un nouveau métier.' },
    more: [
      { level: 'A2', text: 'J\'ai lu que vous formez vos nouveaux collègues. Pour moi, c\'est très important, parce que je veux progresser vite.' },
      { level: 'B1', text: 'Votre équipe à Hô Chi Minh-Ville correspond exactement à ce que je cherche : un travail technique où le français est vraiment utile.' },
    ],
    tip: 'Check that each fact about the company is still true before the interview, and be ready to say where you read it.' },
  { id: 'project', week: 9, question: 'Parlez-moi d\'un projet que vous avez réalisé.', english: 'Tell me about a project you did.',
    start: { level: 'A2', text: 'À l\'université, j\'ai créé une application de [gestion de notes] avec [trois] camarades. J\'ai travaillé sur [la base de données]. Nous avons utilisé [Java]. Nous avons fini le projet à temps.' },
    more: [
      { level: 'B1', text: 'Le plus difficile, c\'était de nous mettre d\'accord. J\'ai donc proposé une réunion courte chaque semaine. Si je recommençais, j\'écrirais les tests plus tôt.' },
    ],
    tip: 'Say je for what you did and nous for the team. Interviewers listen for the difference.' },
  { id: 'problem', week: 11, question: 'Racontez-moi un problème que vous avez résolu.', english: 'Tell me about a problem you solved.',
    start: { level: 'A2', text: 'Un jour, un élève m\'a dit que mon cours était trop difficile. J\'ai posé des questions et j\'ai écouté. Ensuite, j\'ai changé mes exercices. Deux semaines plus tard, il comprenait beaucoup mieux.' },
    more: [
      { level: 'B1', text: 'J\'ai compris qu\'il faut d\'abord écouter avant de proposer une solution. Avec un client mécontent, je ferais la même chose.' },
    ],
    tip: 'Four steps in order: the situation, the problem, what you did, the result. Use a true story of your own.' },
  { id: 'strengths', week: 13, question: 'Quelles sont vos qualités, et que voulez-vous améliorer ?', english: 'What are your strengths, and what do you want to improve?',
    start: { level: 'A2', text: 'J\'apprends vite et j\'aime travailler en équipe. Par exemple, j\'ai appris le français seul(e), en quelques mois. Mais je n\'ai pas encore d\'expérience dans une entreprise informatique. Alors je m\'entraîne chaque semaine.' },
    more: [
      { level: 'B1', text: 'Je sais que je devrai apprendre beaucoup de choses au début. C\'est pour ça que je pose des questions dès que quelque chose n\'est pas clair.' },
    ],
    tip: 'Give proof for the strength and a plan for the weakness, one sentence each.' },
];
export const answerById = new Map(interviewAnswers.map(answer => [answer.id, answer]));

/** Which answers a plan week rehearses: the newest one first, then older ones in turn. */
export function answersForWeek(week: number, from?: number): InterviewAnswer[] {
  const known = interviewAnswers.filter(answer => answer.week <= week);
  if (from !== undefined) return known.slice(from, from + 2);
  if (!known.length) return [];
  const newest = known[known.length - 1];
  if (newest.week === week) return week < 9 ? [newest] : [newest, known[week % (known.length - 1)]];
  const start = (week * 2) % known.length;
  return [known[start], known[(start + 1) % known.length]];
}

/** The sentences an answer has at a level, as separate parts so the page can show what each level adds. */
export const answerParts = (answer: InterviewAnswer, level: CoachLevel) => {
  const order = { A1: 0, A2: 1, B1: 2 };
  return [answer.start, ...answer.more].filter((part, index) => index === 0 || order[part.level] <= order[level]);
};

/** The prompt to paste into Gemini before switching to Live. */
export function answerPrompt(answer: InterviewAnswer, level: CoachLevel): string {
  const model = answerParts(answer, level).map(part => part.text).join(' ');
  return `I am rehearsing one job interview answer in French, out loud. My level is ${level}. You are the interviewer. The question is: « ${answer.question} »
Here is a model for my answer. I will change the parts in [brackets] and may use my own words: « ${model} »
Do this:
1. Ask me the question in French, slowly, and wait until I finish. Do not interrupt a pause.
2. After my answer, tell me in English the one mistake that matters most, and give me a hint so I can fix it myself. If I can't, say the correct sentence once.
3. Ask the question again. We do three rounds. Each time I try to answer a little faster without losing a sentence.
4. After round three, ask me ${level === 'A1' ? 'one very simple follow-up question' : level === 'A2' ? 'two simple follow-up questions, one at a time,' : 'three follow-up questions, one at a time, as a real interviewer would,'} in French.
5. Finish with the three sentences I should practice again, in correct French.`;
}
