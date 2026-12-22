import type { PhaseId, PlanUnit, ReactTask } from './types';
import { task } from './plan-helpers';

/** The lessons in the order they are taught, with their day. A test compares this with the plan. */
export const lessonDays: [day: number, title: string][] = [
  [2, 'Read code you did not write'], [5, 'Change it or make a new one'], [13, 'What runs first'], [15, 'Plan a change with an agent'],
  [23, 'Read a diff'], [27, 'Review TypeScript an agent wrote'], [35, 'Explain a change in two minutes'], [41, 'Review a React component'], [55, 'Review an effect'],
];

/** The two lessons whose checks come back on catch-up day n. Older ones return in turn. */
export function lessonsFor(n: number): string[] {
  const taught = lessonDays.filter(([day]) => day <= n * 7).map(([, title]) => title);
  return [...new Set([taught[(n - 1) % taught.length], taught[(n - 1 + Math.ceil(taught.length / 2)) % taught.length]])];
}

/** The light day after every seven study days: 40 minutes for missed work, and for old skills to come back. */
export function catchUpUnit(n: number, phase: PhaseId): PlanUnit {
  const id = `c${String(n).padStart(2, '0')}`;
  const lessons = lessonsFor(n);
  const tasks: ReactTask[] = [
    task(`${id}-hand`, 'hand', 'hand', 15, n === 1 ? 'Two functions from memory' : 'Exercises that are due', { section: 'hand', leaves: 'exercise', uses: ['functions'],
      scope: n === 1 ? 'The exercises start on day 10. Today, write `percent` and `isPass` again with everything closed.' : 'Every exercise marked due under **By hand**, oldest first, for 15 minutes.',
      skip: 'AI help.', doneWhen: n === 1 ? 'Both run.' : 'The 15 minutes are up, or nothing is due.' }),
    task(`${id}-bugs`, 'agent', 'review', 10, 'Bugs you missed before', { section: 'rounds', leaves: 'review note', uses: ['read-code'],
      scope: 'Under **Review rounds**, open the list of bug types you missed. Take the oldest, open its round, and find the bug again without the answer.', skip: 'Rounds where you found everything.', doneWhen: 'One missed bug explained aloud. Nothing on the list? Tick this and enjoy it.' }),
    n % 4 === 0
      ? task(`${id}-record`, 'agent', 'explain', 15, 'Monthly recording: explain your app in two minutes', { leaves: 'explanation', uses: ['read-code'],
        detail: 'Keep every recording in one folder, with the date in its name. This is how you hear your own progress.',
        scope: 'One take, no script: what the app does, what you changed this month, and what you would do differently. Then play last month\'s recording, if you have one.', skip: 'Recording it again until it is perfect.', doneWhen: 'One dated recording, one thing that got better, and one thing to work on.' })
      : task(`${id}-checks`, 'agent', 'lesson', 15, `Redo the checks: ${lessons.join(', then ')}`, { section: 'lessons', leaves: 'explanation', uses: ['read-code'],
        detail: 'Remembering something after a gap is what makes it stay.',
        scope: `The three checks at the end of ${lessons.length === 1 ? 'the lesson' : 'each lesson'}, aloud, before you open the answers. For a wrong one, read again only the section it comes from.`, skip: 'Reading a whole lesson again.', doneWhen: 'Every check answered aloud, and the wrong ones read again.' }),
  ];
  return { id, kind: 'catchup', phase, startDay: n * 7, length: 1, tasks,
    focus: 'Behind this week? Finish that first, and tick this day as it is. Nothing to catch up on? Do these 40 light minutes. Tired? Rest, and tick it anyway.' };
}
