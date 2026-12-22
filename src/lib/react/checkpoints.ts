import type { Checkpoint } from './types';

/** Evidence instead of feelings. `requires` lets a test prove that nothing here comes before it is taught. */
export const checkpoints: Checkpoint[] = [
  {
    id: 'cp-1', title: 'Checkpoint 1: is JavaScript sticking?', day: 14,
    summary: 'Four small proofs, and one honest question about time.',
    items: [
      { id: 'cp1-write', title: 'Write exercise 1 from memory', how: 'An empty file, 15 minutes, no AI and no notes.', pass: 'Its check prints `true` on every line within 15 minutes.', requires: ['loops', 'if-else', 'functions'] },
      { id: 'cp1-predict', title: 'Predict eight lines', how: 'The prediction in the day 14 task, on paper first.', pass: 'At least 6 of 8 are right.', requires: ['references', 'map-filter', 'and-or-not'] },
      { id: 'cp1-bugs', title: 'Find three planted bugs', how: 'The round called **Checkpoint 1**.', pass: 'At least 2 of 3 found.', requires: ['read-code', 'async-await', 'copy-or-change'] },
      { id: 'cp1-explain', title: 'Explain one function aloud', how: 'A two-minute recording on exercise 1.', pass: 'You said what goes in, what comes out, and why an empty list matters, without reading.', requires: ['functions'] },
    ],
    load: {
      item: { id: 'cp1-load', title: 'French and React both fit', how: 'Count the trial days you missed, or that took longer than planned.', pass: 'Three or fewer of the 14.', requires: [] },
      ifNot: 'Stay at 60 minutes: do the learning part one day and the agent part the next, and tick the day when both are done. The finish moves, and French stays as it is.',
    },
    decisions: [
      { atLeast: 4, text: 'Move to 90 minutes a day on day 15.' },
      { atLeast: 3, text: 'Repeat the day that taught the part you missed, then go on to day 15.' },
      { atLeast: 0, text: 'Give it one more week at 60 minutes. Redo days 4 to 6 and 10 to 13, then take this checkpoint again. That is not a failure: it is cheaper now than in week 6.' },
    ],
  },
  {
    id: 'cp-2', title: 'Checkpoint 2: can you work without help?', day: 56,
    summary: 'A small component alone, bugs in code that is not yours, and a change you can explain.',
    items: [
      { id: 'cp2-rebuild', title: 'Rebuild a filterable list', how: 'Exercise 10 from an empty file. 45 minutes, no AI, no notes.', pass: 'Its test file passes within 45 minutes.', requires: ['state-shape', 'react-forms', 'list-keys', 'pure', 'run-tests'] },
      { id: 'cp2-bugs', title: 'Find five planted bugs', how: 'The round called **Checkpoint 2**.', pass: 'At least 3 of 5 found, with at most 2 false alarms.', requires: ['review-component', 'review-effect'] },
      { id: 'cp2-explain', title: 'Explain one change in three minutes', how: 'A change from your app, with the **Listener** prompt asking questions.', pass: 'You gave the problem, your choice, your proof and one limit, and answered two questions.', requires: ['explain-change'] },
    ],
    decisions: [
      { atLeast: 3, text: 'Go on to testing. From here you decide more, and the plan tells you less.' },
      { atLeast: 2, text: 'Go on, and use the next two catch-up days for the part you missed.' },
      { atLeast: 0, text: 'Take one more week in the core. Redo the exercises that are not easy yet and rounds 5 to 8, then try again.' },
    ],
  },
  {
    id: 'cp-3', title: 'Checkpoint 3: start applying', day: 84,
    summary: 'Version 1 is online. If this passes, you apply this week, for internships and junior React jobs.',
    items: [
      { id: 'cp3-online', title: 'Version 1 is online, with tests', how: 'Open it on a phone that is not yours. Run every test.', pass: 'The whole review flow works there, and every test passes.', requires: ['deploy', 'write-tests', 'routing'] },
      { id: 'cp3-coding', title: 'A 60-minute coding round', how: 'No AI. The **Interviewer** prompt sets a small screen to build.', pass: 'It works at the end of the hour, with at least one test.', requires: ['react-forms', 'effects', 'write-tests'] },
      { id: 'cp3-bugs', title: 'Find six planted bugs', how: 'The week 12 review round.', pass: 'At least 4 of 6 found.', requires: ['code-review', 'review-effect', 'review-ts'] },
    ],
    decisions: [
      { atLeast: 3, text: 'Start applying now, and keep studying while you do.' },
      { atLeast: 2, text: 'Start applying anyway if the app is online. Work on the missing part every day until it passes.' },
      { atLeast: 0, text: 'Not yet. Spend the next week only on what you missed, then try again.' },
    ],
  },
  {
    id: 'cp-4', title: 'Checkpoint 4: the whole stack', day: 126,
    summary: 'One feature from the database to the screen, and every decision in it is yours.',
    items: [
      { id: 'cp4-feature', title: 'Defend a feature from the database to the screen', how: 'Ten minutes, recorded, with the **Tough reviewer** prompt.', pass: 'You explained every layer, and named one thing you turned down and why.', requires: ['web-api', 'ef-core', 'api-tests'] },
      { id: 'cp4-bugs', title: 'Find six planted bugs in C# and TypeScript', how: 'The week 18 review round.', pass: 'At least 4 of 6 found, with at least one in each language.', requires: ['csharp', 'roles', 'code-review'] },
    ],
    decisions: [
      { atLeast: 2, text: 'Add full-stack and .NET jobs to your list.' },
      { atLeast: 1, text: 'Apply for them as well, and repeat the part you missed within two weeks.' },
      { atLeast: 0, text: 'Keep applying for React jobs, and take one more week on the API before you go on.' },
    ],
  },
  {
    id: 'cp-5', title: 'Checkpoint 5: interviews', day: 168,
    summary: 'Two mock interviews. The introduction and the project summary are in French if you have passed the A2 checkpoint in the French course.',
    items: [
      { id: 'cp5-live', title: 'Live coding', how: '60 minutes, no AI, with a real person if you can find one.', pass: 'It works, and you were never silent for more than 20 seconds.', requires: ['live-coding'] },
      { id: 'cp5-defend', title: 'Defend the app', how: '60 minutes of questions, with the **Tough reviewer** prompt or a real person.', pass: 'You defended every decision, or admitted a mistake clearly and said what you would do now.', requires: ['interview-stories', 'french-pitch'] },
    ],
    decisions: [
      { atLeast: 2, text: 'Keep applying, and keep 20 minutes a day of exercises until you have a job.' },
      { atLeast: 0, text: 'Keep applying. Give the weaker part two more weeks, and repeat that mock interview.' },
    ],
  },
];
export const checkpointById = new Map(checkpoints.map(checkpoint => [checkpoint.id, checkpoint]));
export const checkpointItems = (checkpoint: Checkpoint) => [...checkpoint.items, ...(checkpoint.load ? [checkpoint.load.item] : [])];
