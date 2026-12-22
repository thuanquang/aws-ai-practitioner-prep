import type { PlantedBug, ReviewRound } from './types';

type Source = Omit<ReviewRound, 'code' | 'bugs'> & { source: string; bugs: Omit<PlantedBug, 'lines'>[] };

/** In `source`, a line with a bug ends in «id». The marks are removed here, and become line numbers. */
function round({ source, bugs, ...rest }: Source): ReviewRound {
  const lines = source.split('\n');
  return {
    ...rest,
    code: source.replace(/ ?«[a-z-]+»/gu, ''),
    bugs: bugs.map(bug => ({ ...bug, lines: lines.flatMap((line, index) => line.includes(`«${bug.id}»`) ? [index + 1] : []) })),
  };
}

/**
 * Code an agent might write, with real bugs planted in it. tests/fixtures/react-round-proofs.ts has one
 * test for each bug, and scripts/verify-react-course.ts proves that it fails here and passes on `fixed`.
 */
export const reviewRounds: ReviewRound[] = [
  round({
    id: 'round-1', title: 'Round 1: three small functions', day: 7, language: 'js',
    request: 'Write three functions.\n\n1. `passedEssays(essays)` gives back the essays with a score of 50 or more.\n2. `addBonus(essays, points)` gives back new essays with the points added. The essays it was given must stay as they are.\n3. `label(essay)` gives back the title in capitals, then a colon and the score, such as `MY CITY: 70`.',
    source: `const PASS = 50;

function passedEssays(essays) {
  return essays.filter((essay) => essay.score > PASS); «edge»
}

function addBonus(essays, points) {
  return essays.map((essay) => {
    essay.score = essay.score + points; «changes-original»
    return essay; «changes-original»
  });
}

function label(essay) {
  const title = essay.title.trim();
  title.toUpperCase(); «thrown-away»
  return title + ": " + essay.score;
}
`,
    bugs: [
      { id: 'edge', kind: 'Wrong boundary', what: '`>` leaves out an essay with exactly 50.', effect: 'A student with a score of 50 is missing from the list of people who passed.', fix: 'Use `>=`. The request says "50 or more".' },
      { id: 'changes-original', kind: 'Changed the original', what: '`map` makes a new list, but this function changes the essays inside it.', effect: 'The original scores go up too. Call it twice and everyone gets the bonus twice.', fix: 'Give back a new object: `({ ...essay, score: essay.score + points })`.' },
      { id: 'thrown-away', kind: 'Result thrown away', what: '`toUpperCase()` gives back a new text. Nobody keeps it.', effect: 'The label shows the title as it was typed.', fix: 'Keep the result: `const title = essay.title.trim().toUpperCase();`.' },
    ],
    fine: [
      '`PASS` in capitals is only a style. Many teams write fixed values this way.',
      '`trim()` is used correctly here: its result is kept in `title`.',
      'Joining text and a number with `+` is fine when text is what you want.',
    ],
    fixed: `const PASS = 50;

function passedEssays(essays) {
  return essays.filter((essay) => essay.score >= PASS);
}

function addBonus(essays, points) {
  return essays.map((essay) => ({ ...essay, score: essay.score + points }));
}

function label(essay) {
  const title = essay.title.trim().toUpperCase();
  return title + ": " + essay.score;
}
`,
  }),
  round({
    id: 'round-2', title: 'Round 2: loops that stop at the wrong time', day: 11, language: 'js',
    request: 'Write three functions.\n\n1. `firstWaiting(essays)` gives back the first essay whose status is `"waiting"`, or `null` if there is none.\n2. `longest(titles)` gives back the longest title. An empty list gives an empty text.\n3. `countIf(list, test)` counts the items for which `test` gives `true`.',
    source: `function firstWaiting(essays) {
  for (const essay of essays) {
    if (essay.status === "waiting") {
      return essay;
    } else {
      return null; «gives-up»
    }
  }
}

function longest(titles) {
  let best = "";
  for (let i = 0; i <= titles.length; i++) { «too-far»
    if (titles[i].length > best.length) {
      best = titles[i];
    }
  }
  return best;
}

function countIf(list, test) {
  let count = 0;
  for (const item of list) {
    if (test(item)) {
      count = count + 1;
    }
  }
  return count;
}
`,
    bugs: [
      { id: 'gives-up', kind: 'Returns too early', what: 'The `else` returns after the first essay, so the loop never reaches the second.', effect: 'If the first essay is already approved, the page says that nothing is waiting.', fix: 'Remove the `else`, and put `return null;` after the loop.' },
      { id: 'too-far', kind: 'Loop runs too far', what: '`<=` lets `i` go one past the last position.', effect: '`titles[i]` is `undefined` there, and `undefined.length` stops the program with an error.', fix: 'Use `<`, or `for (const title of titles)`, which cannot go too far.' },
    ],
    fine: [
      '`countIf` calls `test(item)` with brackets, and that is right: it wants the answer now. You leave the brackets out only when you hand a function over.',
      'Starting `best` with an empty text is what makes an empty list work.',
      'For two titles of equal length, the first one wins. The request does not say, so that is a question to ask and not a bug.',
    ],
    fixed: `function firstWaiting(essays) {
  for (const essay of essays) {
    if (essay.status === "waiting") {
      return essay;
    }
  }
  return null;
}

function longest(titles) {
  let best = "";
  for (const title of titles) {
    if (title.length > best.length) {
      best = title;
    }
  }
  return best;
}

function countIf(list, test) {
  let count = 0;
  for (const item of list) {
    if (test(item)) {
      count = count + 1;
    }
  }
  return count;
}
`,
  }),
  round({
    id: 'round-c1', title: 'Checkpoint 1: scores that take a moment', day: 14, language: 'js',
    request: 'Write two functions.\n\n1. `addScores(essays, getScore)`. `getScore(id)` is an `async` function that gives a score, or `null` when no teacher has scored the essay yet. Give back new essays with their score. The essays you were given must stay as they are.\n2. `averageScore(essays)` gives back the average of the essays that have a score, and 0 if none has one.',
    source: `async function addScores(essays, getScore) {
  const result = [];
  for (const essay of essays) {
    const score = getScore(essay.id); «no-await»
    essay.score = score; «changes-original»
    result.push(essay); «changes-original»
  }
  return result;
}

function averageScore(essays) {
  let total = 0;
  let count = 0;
  for (const essay of essays) {
    if (essay.score !== null) {
      total = total + essay.score;
    }
    count = count + 1; «counts-all»
  }
  if (count === 0) {
    return 0;
  }
  return total / count;
}
`,
    bugs: [
      { id: 'no-await', kind: 'Missing await', what: '`getScore` gives back a promise, and nobody waits for it.', effect: 'Every score is a promise. The page shows "[object Promise]", and the average is not a number.', fix: 'Write `const score = await getScore(essay.id);`.' },
      { id: 'changes-original', kind: 'Changed the original', what: 'It puts the score on the essay it was given, and then puts that same essay in the new list.', effect: 'The caller\'s essays change, although the request says they must not.', fix: 'Push a new object: `result.push({ ...essay, score: score });`.' },
      { id: 'counts-all', kind: 'Wrong rule', what: 'The count goes up for every essay, also for the ones with no score.', effect: 'One essay with 80 and one with no score give an average of 40.', fix: 'Move `count = count + 1;` inside the `if`.' },
    ],
    fine: [
      '`essay.score !== null` is the right check. `if (essay.score)` would leave out a score of 0.',
      '`push` changes `result`, but that list was made inside the function. Nobody else has it.',
      'Asking for one score at a time is slow, but it is correct. The request does not mention speed.',
    ],
    fixed: `async function addScores(essays, getScore) {
  const result = [];
  for (const essay of essays) {
    const score = await getScore(essay.id);
    result.push({ ...essay, score: score });
  }
  return result;
}

function averageScore(essays) {
  let total = 0;
  let count = 0;
  for (const essay of essays) {
    if (essay.score !== null) {
      total = total + essay.score;
      count = count + 1;
    }
  }
  if (count === 0) {
    return 0;
  }
  return total / count;
}
`,
  }),
  round({
    id: 'round-3', title: 'Round 3: a form on a plain page', day: 21, language: 'html',
    request: 'Add a form with one field, "Essay title", and a "Hand in" button. When it is sent, add the title to the list under the form and empty the field. The page must not reload.',
    source: `<form id="hand-in">
  <label>Essay title</label> «no-label»
  <input id="title" name="title" required>
  <button type="button">Hand in</button> «dead-button»
</form>
<ul id="essays"></ul>

<script>
  const form = document.querySelector("#hand-in");
  const field = document.querySelector("#title");
  const list = document.querySelector("#essays");

  form.addEventListener("submit", () => { «reloads»
    const item = document.createElement("li");
    item.textContent = field.value;
    list.append(item);
    form.reset();
  });
</script>
`,
    bugs: [
      { id: 'no-label', kind: 'Not reachable by label', what: 'The label is next to the field but not connected to it.', effect: 'Clicking the words does nothing, and a screen reader does not say what the field is for.', fix: 'Write `<label for="title">`, or put the field inside the label.' },
      { id: 'dead-button', kind: 'Button does not submit', what: 'A button with `type="button"` does not send a form.', effect: 'You click "Hand in" and nothing happens.', fix: 'Write `type="submit"`.' },
      { id: 'reloads', kind: 'Page reloads', what: 'The handler never calls `preventDefault()`.', effect: 'The browser sends the form itself and reloads the page. The list is empty again.', fix: 'Take the event, `(event) => {`, and call `event.preventDefault();` first.' },
    ],
    fine: [
      '`textContent` is the safe choice. It shows a title as text, even if someone types HTML into the field.',
      '`required` already stops an empty title, so the script does not have to.',
      '`form.reset()` empties the field, as the request asks.',
    ],
    fixed: `<form id="hand-in">
  <label for="title">Essay title</label>
  <input id="title" name="title" required>
  <button type="submit">Hand in</button>
</form>
<ul id="essays"></ul>

<script>
  const form = document.querySelector("#hand-in");
  const field = document.querySelector("#title");
  const list = document.querySelector("#essays");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const item = document.createElement("li");
    item.textContent = field.value;
    list.append(item);
    form.reset();
  });
</script>
`,
  }),
  round({
    id: 'round-4', title: 'Round 4: TypeScript that has no errors', day: 28, language: 'ts',
    request: 'Write three functions for the essay page.\n\n1. `loadEssays(url)` requests a JSON file that contains a list of essays. If the server says no, or the file is not a list, it throws an error.\n2. `scoreLine(essay)` gives a line such as `My city: 70 points`, or `My city: no score yet`.\n3. `parseStatus(text)` turns text from an old file into a `Status`, and throws an error for anything else.',
    source: `export type Status = "waiting" | "approved" | "returned";
export type Essay = { id: number; title: string; status: Status; score?: number };

export async function loadEssays(url: string): Promise<Essay[]> {
  const response = await fetch(url); «no-ok»
  const data: any = await response.json(); «any-data»
  return data;
}

export function scoreLine(essay: Essay): string {
  return essay.title + ": " + essay.score!.toFixed(0) + " points"; «bang»
}

export function parseStatus(text: string): Status {
  return text as Status; «as-status»
}
`,
    bugs: [
      { id: 'no-ok', kind: 'Failure not handled', what: 'Nothing looks at `response.ok`.', effect: 'When the server says 500 and sends a list anyway, or an empty one, the page shows it as if all were well.', fix: 'Add `if (!response.ok) { throw new Error("Server said " + response.status); }`.' },
      { id: 'any-data', kind: 'Type check switched off', what: '`any` tells TypeScript to stop checking. Whatever arrives is called a list of essays.', effect: 'If the file holds an object, the page breaks later, in some other place, with a strange message.', fix: 'Use `unknown`, then check `Array.isArray(data)` before you give it back.' },
      { id: 'bang', kind: 'Unchecked claim about a type', what: 'The `!` claims that a score is always there. The type says it may be missing.', effect: 'The page crashes on the first essay without a score.', fix: 'Check `essay.score === undefined` first, and give back "no score yet".' },
      { id: 'as-status', kind: 'Unchecked claim about a type', what: '`as Status` checks nothing. It only tells TypeScript to believe you.', effect: '"aproved" becomes a `Status`, and that essay appears in no filter.', fix: 'Compare the text with the three allowed values, and throw an error for anything else.' },
    ],
    fine: [
      '`Promise<Essay[]>` is the right type for an `async` function that gives a list.',
      '`toFixed(0)` gives text without decimals. That is fine for a line on the page.',
      'The functions throw errors and do not catch them. The request asks for that, and the page decides what to show.',
    ],
    fixed: `export type Status = "waiting" | "approved" | "returned";
export type Essay = { id: number; title: string; status: Status; score?: number };

export async function loadEssays(url: string): Promise<Essay[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Server said " + response.status);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Expected a list of essays");
  }
  return data;
}

export function scoreLine(essay: Essay): string {
  if (essay.score === undefined) {
    return essay.title + ": no score yet";
  }
  return essay.title + ": " + essay.score.toFixed(0) + " points";
}

export function parseStatus(text: string): Status {
  if (text === "waiting" || text === "approved" || text === "returned") {
    return text;
  }
  throw new Error("Unknown status: " + text);
}
`,
  }),
  round({
    id: 'round-5', title: 'Round 5: a React list', day: 34, language: 'tsx',
    request: 'Build `EssayBoard`. It shows the essays it receives, sorted by title. Each one has a checkbox labeled with its title, the student\'s name, and the number of comments if there are any. With no essays, it says so. Other parts of the page use the same list, so it must not change.',
    source: `type Essay = { id: number; title: string; student: string; comments: number };

export default function EssayBoard({ essays }: { essays: Essay[] }) {
  const sorted = essays.sort((a, b) => a.title.localeCompare(b.title)); «sorts-prop»

  if (essays.length === 0) {
    return <p>No essays yet.</p>;
  }

  return (
    <ul>
      {sorted.map((essay, index) => (
        <li key={index}> «index-key»
          <label>
            <input type="checkbox" /> {essay.title}
          </label>
          <span> by {essay.student} </span>
          {essay.comments && <span>{essay.comments} comments</span>} «zero»
        </li>
      ))}
    </ul>
  );
}
`,
    bugs: [
      { id: 'sorts-prop', kind: 'Changed the original', what: '`sort` changes the list it is called on, and this list belongs to the parent.', effect: 'Another part of the page that shows the newest essay first is suddenly in a different order.', fix: 'Sort a copy: `[...essays].sort(...)`.' },
      { id: 'index-key', kind: 'Wrong key', what: 'The key is the position, not the essay.', effect: 'You tick an essay, a new one arrives above it, and now the tick is on the wrong essay.', fix: 'Use `key={essay.id}`.' },
      { id: 'zero', kind: 'Zero shown on the page', what: 'With 0 comments, `&&` gives 0, and React shows it.', effect: 'A lonely "0" appears after the student\'s name.', fix: 'Compare: `essay.comments > 0 && ...`.' },
    ],
    fine: [
      'Checking for an empty list after sorting is fine. Sorting an empty list costs nothing.',
      'The checkbox inside its label needs no `id`.',
      '`localeCompare` is the right way to sort titles, also with French or Vietnamese letters.',
    ],
    fixed: `type Essay = { id: number; title: string; student: string; comments: number };

export default function EssayBoard({ essays }: { essays: Essay[] }) {
  const sorted = [...essays].sort((a, b) => a.title.localeCompare(b.title));

  if (essays.length === 0) {
    return <p>No essays yet.</p>;
  }

  return (
    <ul>
      {sorted.map((essay) => (
        <li key={essay.id}>
          <label>
            <input type="checkbox" /> {essay.title}
          </label>
          <span> by {essay.student} </span>
          {essay.comments > 0 && <span>{essay.comments} comments</span>}
        </li>
      ))}
    </ul>
  );
}
`,
  }),
  round({
    id: 'round-6', title: 'Round 6: state', day: 42, language: 'tsx',
    request: 'Build `EssayPanel`. It shows the title it receives, a score that starts at 50 with a "+10" button, and a list of comments. A form adds a comment, and "Undo" removes the last one. When the parent passes another title, the new title is shown.',
    source: `import { useState } from "react";

export default function EssayPanel({ title }: { title: string }) {
  const [heading] = useState(title); «copied-prop»
  const [score, setScore] = useState(50);
  const [comments, setComments] = useState<string[]>([]);
  const [text, setText] = useState("");

  function addFive() {
    setScore(score + 5); «old-score»
  }

  function addComment() { «reloads»
    setComments([...comments, text]);
    setText("");
  }

  function undo() {
    comments.pop(); «pops-state»
    setComments(comments); «pops-state»
  }

  return (
    <section>
      <h2>{heading}</h2>
      <p>Score: {score}</p>
      <button type="button" onClick={() => { addFive(); addFive(); }}>+10</button>
      <form onSubmit={addComment}>
        <label>
          Comment <input value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button type="submit">Add</button>
      </form>
      <button type="button" onClick={undo}>Undo</button>
      <ul>
        {comments.map((comment, index) => (
          <li key={index}>{comment}</li>
        ))}
      </ul>
    </section>
  );
}
`,
    bugs: [
      { id: 'copied-prop', kind: 'Copied state', what: '`useState(title)` uses the prop only for the first render.', effect: 'The teacher opens another essay, and the old title stays.', fix: 'Remove the state and show `{title}`.' },
      { id: 'old-score', kind: 'Old state value', what: 'Both calls in one click start from the same `score`.', effect: '"+10" adds 5.', fix: 'Use the last value: `setScore((last) => last + 5)`.' },
      { id: 'reloads', kind: 'Page reloads', what: 'The form handler does not take the event, so it never calls `preventDefault()`.', effect: 'Adding a comment reloads the page, and every comment is lost.', fix: 'Take the event and call `event.preventDefault();` first.' },
      { id: 'pops-state', kind: 'Changed the original', what: '`pop` changes the list in state, and then hands React the same list.', effect: 'React sees the same list and does nothing. "Undo" seems broken until something else changes.', fix: 'Make a new list: `setComments(comments.slice(0, -1))`.' },
    ],
    fine: [
      'The position as a key is acceptable in this list. Comments are only added and removed at the end, and they hold no state. An id would still be better.',
      '`setComments([...comments, text])` is right: a new list, once for each click.',
      'The two calls of `addFive()` are odd, but they work once each one uses the last value.',
    ],
    fixed: `import { useState } from "react";

export default function EssayPanel({ title }: { title: string }) {
  const [score, setScore] = useState(50);
  const [comments, setComments] = useState<string[]>([]);
  const [text, setText] = useState("");

  function addFive() {
    setScore((last) => last + 5);
  }

  function addComment(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setComments([...comments, text]);
    setText("");
  }

  function undo() {
    setComments(comments.slice(0, -1));
  }

  return (
    <section>
      <h2>{title}</h2>
      <p>Score: {score}</p>
      <button type="button" onClick={() => { addFive(); addFive(); }}>+10</button>
      <form onSubmit={addComment}>
        <label>
          Comment <input value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button type="submit">Add</button>
      </form>
      <button type="button" onClick={undo}>Undo</button>
      <ul>
        {comments.map((comment, index) => (
          <li key={index}>{comment}</li>
        ))}
      </ul>
    </section>
  );
}
`,
  }),
  round({
    id: 'round-7', title: 'Round 7: the review flow', day: 49, language: 'ts',
    request: 'Write the reducer for the review flow.\n\n- A teacher can correct the score only while the essay is waiting.\n- Approving needs a score. 0 is a score.\n- Sending back needs a reason that is not only spaces. The reason is saved with the essay.\n- An approved or returned essay does not change any more.\n- A step that is not allowed gives back the same essay.\n- The page also shows the difference between the teacher\'s score and the draft score.',
    source: `export type Essay = {
  draftScore: number;
  score: number | null;
  difference: number | null; «stored-difference»
  status: "waiting" | "approved" | "returned";
  reason: string;
};
export type Action =
  | { type: "corrected"; score: number }
  | { type: "approved" }
  | { type: "returned"; reason: string };

export function reviewReducer(essay: Essay, action: Action): Essay {
  switch (action.type) {
    case "corrected":
      return { ...essay, score: action.score }; «after-approval»
    case "approved":
      if (essay.status !== "waiting" || essay.score === null) {
        return essay;
      }
      essay.status = "approved"; «changes-original»
      return essay; «changes-original»
    case "returned":
      if (essay.status !== "waiting") {
        return essay;
      }
      return { ...essay, status: "returned", reason: action.reason }; «empty-reason»
  }
}
`,
    bugs: [
      { id: 'stored-difference', kind: 'Copied state', what: '`difference` is stored, although it can be worked out from the two scores. No step updates it.', effect: 'The teacher corrects 60 to 70, and the page still shows the old difference.', fix: 'Remove the field, and work it out where it is shown.' },
      { id: 'after-approval', kind: 'Wrong rule', what: 'Correcting does not look at the status.', effect: 'A score can change after the essay was approved, and the student sees a different mark.', fix: 'Start with `if (essay.status !== "waiting") { return essay; }`.' },
      { id: 'changes-original', kind: 'Changed the original', what: 'The approved step changes the essay it was given, and gives the same one back.', effect: 'React sees the same object and does not draw the page again.', fix: 'Give back `{ ...essay, status: "approved" }`.' },
      { id: 'empty-reason', kind: 'Wrong rule', what: 'Nothing checks the reason.', effect: 'An essay goes back to the student with no explanation.', fix: 'Refuse the step when `action.reason.trim() === ""`.' },
    ],
    fine: [
      '`essay.score === null` is the right check. `!essay.score` would refuse to approve a score of 0.',
      'There is no `default`. TypeScript knows that all three actions are handled.',
      'Giving back the same essay for a step that is not allowed is what the request asks for.',
    ],
    fixed: `export type Essay = {
  draftScore: number;
  score: number | null;
  status: "waiting" | "approved" | "returned";
  reason: string;
};
export type Action =
  | { type: "corrected"; score: number }
  | { type: "approved" }
  | { type: "returned"; reason: string };

export function reviewReducer(essay: Essay, action: Action): Essay {
  if (essay.status !== "waiting") {
    return essay;
  }
  switch (action.type) {
    case "corrected":
      return { ...essay, score: action.score };
    case "approved":
      return essay.score === null ? essay : { ...essay, status: "approved" };
    case "returned":
      return action.reason.trim() === ""
        ? essay
        : { ...essay, status: "returned", reason: action.reason };
  }
}

export function difference(essay: Essay): number | null {
  return essay.score === null ? null : essay.score - essay.draftScore;
}
`,
  }),
  round({
    id: 'round-8', title: 'Round 8: effects', day: 55, language: 'tsx',
    request: 'Build `ClassPage`. It loads `/classes/` + `classId` + `.json` and lists the titles. If that fails, it shows a message. It counts the seconds since the page was opened. The title of the browser tab is always "Class " and the current class.',
    source: `import { useEffect, useState } from "react";

type Essay = { id: number; title: string };

export default function ClassPage({ classId }: { classId: string }) {
  const [essays, setEssays] = useState<Essay[]>([]);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/classes/" + classId + ".json");
        if (!response.ok) {
          throw new Error("Server said " + response.status);
        }
        setEssays(await response.json()); «late-reply» «old-error»
      } catch {
        setError("Could not load the essays.");
      }
    }
    load();
  }, [classId]);

  useEffect(() => {
    setInterval(() => setSeconds((last) => last + 1), 1000); «no-cleanup»
  }, []);

  useEffect(() => {
    document.title = "Class " + classId;
  }, []); «old-title»

  return (
    <main>
      <p>Open for {seconds} seconds</p>
      {error !== "" && <p role="alert">{error}</p>}
      <ul>
        {essays.map((essay) => (
          <li key={essay.id}>{essay.title}</li>
        ))}
      </ul>
    </main>
  );
}
`,
    bugs: [
      { id: 'late-reply', kind: 'Late reply wins', what: 'Nothing checks whether the reply is still for the class on the screen.', effect: 'You switch from class A to class B. A\'s slow reply arrives last, and B\'s page shows A\'s essays.', fix: 'Use an `ignore` variable that the cleanup sets to `true`, and check it before every `set`.' },
      { id: 'old-error', kind: 'Failure not handled', what: 'The message is set after a failure and never removed.', effect: 'One class fails, the next one loads well, and the message is still there.', fix: 'Call `setError("")` when a new request starts.' },
      { id: 'no-cleanup', kind: 'No cleanup', what: 'The timer is started and never stopped.', effect: 'It keeps running after you leave the page. Come back three times, and three timers are running.', fix: 'Keep its number, and give back `() => clearInterval(timer)`.' },
      { id: 'old-title', kind: 'Missing dependency', what: 'The effect uses `classId`, but its list is empty.', effect: 'The tab keeps the name of the first class.', fix: 'Write `[classId]`. The linter warns about this one.' },
    ],
    fine: [
      '`[]` is right for the timer. It uses the last value inside `setSeconds`, so it depends on nothing.',
      'An effect for the tab\'s title is correct. The tab is outside React.',
      'The `async` function sits inside the effect because an effect itself must not be `async`.',
    ],
    fixed: `import { useEffect, useState } from "react";

type Essay = { id: number; title: string };

export default function ClassPage({ classId }: { classId: string }) {
  const [essays, setEssays] = useState<Essay[]>([]);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setError("");
      try {
        const response = await fetch("/classes/" + classId + ".json");
        if (!response.ok) {
          throw new Error("Server said " + response.status);
        }
        const loaded: Essay[] = await response.json();
        if (!ignore) {
          setEssays(loaded);
        }
      } catch {
        if (!ignore) {
          setError("Could not load the essays.");
        }
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [classId]);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((last) => last + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.title = "Class " + classId;
  }, [classId]);

  return (
    <main>
      <p>Open for {seconds} seconds</p>
      {error !== "" && <p role="alert">{error}</p>}
      <ul>
        {essays.map((essay) => (
          <li key={essay.id}>{essay.title}</li>
        ))}
      </ul>
    </main>
  );
}
`,
  }),
  round({
    id: 'round-c2', title: 'Checkpoint 2: the review queue', day: 56, language: 'tsx',
    request: 'Build `ReviewQueue`. It lists the essays it receives. A "Search" field filters them by title. Each essay has a "Pick" button, and a field for a private note. When at least one essay is picked, a button says how many will be approved. The Escape key empties the search. New essays from the parent appear at once.',
    source: `import { useEffect, useState } from "react";

type Essay = { id: number; title: string };

export default function ReviewQueue({ essays }: { essays: Essay[] }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(essays); «stored-list»
  const [picked, setPicked] = useState<number[]>([]);

  useEffect(() => {
    setShown(essays.filter((essay) => essay.title.includes(query))); «stored-list»
  }, [query]); «stored-list»

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setQuery("");
      }
    }
    window.addEventListener("keydown", handleKey); «no-cleanup»
  }, []);

  function pick(id: number) {
    picked.push(id); «pushes-state»
    setPicked(picked); «pushes-state»
  }

  return (
    <section>
      <label>
        Search <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <ul>
        {shown.map((essay, index) => (
          <li key={index}> «index-key»
            {essay.title}
            <button type="button" onClick={() => pick(essay.id)}>Pick {essay.title}</button>
            <input aria-label={"Note for " + essay.title} />
          </li>
        ))}
      </ul>
      {picked.length && <button type="button">Approve {picked.length}</button>} «zero»
    </section>
  );
}
`,
    bugs: [
      { id: 'stored-list', kind: 'Copied state', what: 'The filtered list is kept in state by an effect that only watches the search.', effect: 'New essays from the parent do not appear until someone types.', fix: 'Remove the state and the effect. Work it out while rendering: `const shown = essays.filter(...)`.' },
      { id: 'no-cleanup', kind: 'No cleanup', what: 'The key listener is added and never removed.', effect: 'Each time the page is opened, one more listener stays behind.', fix: 'Give back `() => window.removeEventListener("keydown", handleKey)`.' },
      { id: 'pushes-state', kind: 'Changed the original', what: '`push` changes the list in state and hands React the same list.', effect: 'You pick an essay, and the button with the number does not appear.', fix: 'Make a new list: `setPicked([...picked, id])`.' },
      { id: 'index-key', kind: 'Wrong key', what: 'The key is the position in the filtered list.', effect: 'You write a note, then search, and the note is next to another essay.', fix: 'Use `key={essay.id}`.' },
      { id: 'zero', kind: 'Zero shown on the page', what: 'With nothing picked, `&&` gives 0, and React shows it.', effect: 'A "0" stands under the list.', fix: 'Compare: `picked.length > 0 && ...`.' },
    ],
    fine: [
      '`[]` is right for the key listener. It only uses `setQuery`, which never changes.',
      '`aria-label` is acceptable for the note field, because the title is already visible next to it.',
      'The search looks at capitals. The request does not say otherwise, so ask instead of counting it as a bug.',
    ],
    fixed: `import { useEffect, useState } from "react";

type Essay = { id: number; title: string };

export default function ReviewQueue({ essays }: { essays: Essay[] }) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<number[]>([]);

  const shown = essays.filter((essay) => essay.title.includes(query));

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setQuery("");
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function pick(id: number) {
    setPicked([...picked, id]);
  }

  return (
    <section>
      <label>
        Search <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <ul>
        {shown.map((essay) => (
          <li key={essay.id}>
            {essay.title}
            <button type="button" onClick={() => pick(essay.id)}>Pick {essay.title}</button>
            <input aria-label={"Note for " + essay.title} />
          </li>
        ))}
      </ul>
      {picked.length > 0 && <button type="button">Approve {picked.length}</button>}
    </section>
  );
}
`,
  }),
];
export const roundById = new Map(reviewRounds.map(item => [item.id, item]));
