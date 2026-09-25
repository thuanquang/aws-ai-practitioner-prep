import type { LessonTutorial, TutorialCheck } from '../tutorial';

/** Positional authoring helpers keep the data readable; every paragraph and question is authored. */
export const section = (title: string, ...paragraphs: string[]) => ({ title, paragraphs });
export const question = (q: string, options: string[], answer: number, why: string, hint: string): TutorialCheck => ({ q, options, answer, why, hint });
export const tutorial = (
  scenario: string, sections: LessonTutorial['sections'],
  title: string, steps: string[], result: string,
  claim: string, correction: string, recap: string[],
  check: TutorialCheck, practice: TutorialCheck, transfer: TutorialCheck,
  sources: [string, string][],
): LessonTutorial => ({ scenario, sections, example: { title, steps, result }, misconception: { claim, correction }, recap, check, practice, transfer, sources: sources.map(([title, url]) => ({ title, url })) });
