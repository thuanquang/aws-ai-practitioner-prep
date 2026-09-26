/** Author each tutorial for its own lesson; sources are optional reading, never prerequisites. */
export type TutorialCheck = {
  q: string;
  options: string[];
  answer: number;
  why: string;
  hint: string;
};

export type LessonTutorial = {
  scenario: string;
  sections: { id?: string; title: string; paragraphs: string[] }[];
  example: { title: string; steps: string[]; result: string };
  misconception: { claim: string; correction: string };
  recap: string[];
  check: TutorialCheck;
  practice: TutorialCheck;
  transfer: TutorialCheck;
  sources: { title: string; url: string }[];
};
