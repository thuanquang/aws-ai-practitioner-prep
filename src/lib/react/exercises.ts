import type { Exercise } from './types';

/**
 * Twelve short exercises, written by hand with no AI, repeated until they are easy.
 * scripts/verify-react-course.ts runs every solution against its test, and checks that every wrong version fails.
 */
export const exercises: Exercise[] = [
  {
    id: 'average-passing', n: 1, title: 'The average of the passing scores', startDay: 10, targetMinutes: 8, language: 'js', file: 'average-passing.js',
    spec: 'Write `averagePassing(scores, passMark)`.\n\n- It gives back the average of the scores that are at least `passMark`.\n- If no score passes, or the list is empty, it gives back 0.\n\n`averagePassing([40, 60, 80], 50)` gives 70.',
    csharp: 'In C# you might write `scores.Where(s => s >= passMark).DefaultIfEmpty(0).Average()`. Here, write the loop yourself.',
    exports: ['averagePassing'],
    solution: `function averagePassing(scores, passMark) {
  let total = 0;
  let count = 0;
  for (const score of scores) {
    if (score >= passMark) {
      total = total + score;
      count = count + 1;
    }
  }
  if (count === 0) {
    return 0;
  }
  return total / count;
}
`,
    check: `Paste this under your function and run the file with \`node\`. Every line must print \`true\`.

\`\`\`js
console.log(averagePassing([40, 60, 80], 50) === 70);
console.log(averagePassing([50, 49], 50) === 50);
console.log(averagePassing([10, 20], 50) === 0);
console.log(averagePassing([], 50) === 0);
\`\`\``,
    test: { file: 'average-passing.test.js', code: `import { expect, test } from "vitest";
import { averagePassing } from "./average-passing";

test("averages only the passing scores", () => {
  expect(averagePassing([40, 60, 80], 50)).toBe(70);
});

test("a score equal to the pass mark passes", () => {
  expect(averagePassing([50, 49], 50)).toBe(50);
});

test("gives 0 when nothing passes", () => {
  expect(averagePassing([10, 20], 50)).toBe(0);
  expect(averagePassing([], 50)).toBe(0);
});
` },
    wrong: [
      { from: '  if (count === 0) {\n    return 0;\n  }\n', to: '', why: 'Dividing 0 by 0 gives `NaN` in JavaScript, with no error. The page would show "NaN".' },
      { from: 'score >= passMark', to: 'score > passMark', why: 'A score equal to the pass mark must pass.' },
      { from: 'return total / count;', to: 'return total / scores.length;', why: 'That divides by every score, not only by the ones that passed.' },
    ],
  },
  {
    id: 'find-one', n: 2, title: 'Find one item and stop', startDay: 11, targetMinutes: 6, language: 'js', file: 'essay-title.js',
    spec: 'Write `essayTitle(essays, id)`. Each essay has an `id` and a `title`.\n\n- It gives back the title of the essay with that id.\n- It stops looking as soon as it finds it.\n- If there is no such essay, it gives back `"Not found"`.',
    csharp: 'This is `FirstOrDefault`, written out.',
    exports: ['essayTitle'],
    solution: `function essayTitle(essays, id) {
  for (const essay of essays) {
    if (essay.id === id) {
      return essay.title;
    }
  }
  return "Not found";
}
`,
    check: `Paste this under your function and run the file with \`node\`. Every line must print \`true\`.

\`\`\`js
const essays = [{ id: 1, title: "My city" }, { id: 2, title: "My job" }];
console.log(essayTitle(essays, 1) === "My city");
console.log(essayTitle(essays, 2) === "My job");
console.log(essayTitle(essays, 9) === "Not found");
console.log(essayTitle([], 1) === "Not found");
\`\`\``,
    test: { file: 'essay-title.test.js', code: `import { expect, test } from "vitest";
import { essayTitle } from "./essay-title";

const essays = [
  { id: 1, title: "My city" },
  { id: 2, title: "My job" },
];

test("finds the first and the last essay", () => {
  expect(essayTitle(essays, 1)).toBe("My city");
  expect(essayTitle(essays, 2)).toBe("My job");
});

test("says when there is no such essay", () => {
  expect(essayTitle(essays, 9)).toBe("Not found");
  expect(essayTitle([], 1)).toBe("Not found");
});

test("stops after it finds the essay", () => {
  let looked = 0;
  function* counted() {
    for (const essay of essays) {
      looked = looked + 1;
      yield essay;
    }
  }
  essayTitle(counted(), 1);
  expect(looked).toBe(1);
});
` },
    wrong: [
      { from: '      return essay.title;\n    }\n', to: '      return essay.title;\n    } else {\n      return "Not found";\n    }\n', why: 'The `else` gives up after the first essay. "Not found" belongs after the loop.' },
      { from: '  for (const essay of essays) {\n    if (essay.id === id) {\n      return essay.title;\n    }\n  }\n  return "Not found";', to: '  let found = "Not found";\n  for (const essay of essays) {\n    if (essay.id === id) {\n      found = essay.title;\n    }\n  }\n  return found;', why: 'The answer is right, but the loop still looks at every essay after it has found the one it wants.' },
    ],
  },
  {
    id: 'change-one', n: 3, title: 'Change one item, leave the original alone', startDay: 12, targetMinutes: 6, language: 'js', file: 'set-score.js',
    spec: 'Write `setScore(essays, id, score)`.\n\n- It gives back a new list in which the essay with that id has the new score.\n- The other essays stay as they are.\n- The list and the essays you were given must not change.\n\nThis is the most common line in all of React.',
    csharp: 'With C# records: `essays.Select(e => e.Id == id ? e with { Score = score } : e)`.',
    exports: ['setScore'],
    solution: `function setScore(essays, id, score) {
  return essays.map((essay) =>
    essay.id === id ? { ...essay, score: score } : essay
  );
}
`,
    check: `Paste this under your function and run the file with \`node\`. Every line must print \`true\`.

\`\`\`js
const before = [{ id: 1, score: 40 }, { id: 2, score: 60 }];
const after = setScore(before, 2, 75);
console.log(after[1].score === 75);
console.log(after[0].score === 40);
console.log(before[1].score === 60);
console.log(after !== before);
\`\`\``,
    test: { file: 'set-score.test.js', code: `import { expect, test } from "vitest";
import { setScore } from "./set-score";

const start = () => [
  { id: 1, title: "My city", score: 40 },
  { id: 2, title: "My job", score: 60 },
];

test("changes one score and nothing else", () => {
  expect(setScore(start(), 2, 75)).toEqual([
    { id: 1, title: "My city", score: 40 },
    { id: 2, title: "My job", score: 75 },
  ]);
});

test("leaves the original alone", () => {
  const before = start();
  const after = setScore(before, 2, 75);
  expect(before).toEqual(start());
  expect(after).not.toBe(before);
});

test("keeps the essays that did not change", () => {
  const before = start();
  expect(setScore(before, 2, 75)[0]).toBe(before[0]);
});
` },
    wrong: [
      { from: '  return essays.map((essay) =>\n    essay.id === id ? { ...essay, score: score } : essay\n  );', to: '  for (const essay of essays) {\n    if (essay.id === id) {\n      essay.score = score;\n    }\n  }\n  return essays;', why: 'It changes the essay you were given. React would not notice, because the list is still the same list.' },
      { from: '  return essays.map((essay) =>\n    essay.id === id ? { ...essay, score: score } : essay\n  );', to: '  const copy = [...essays];\n  for (const essay of copy) {\n    if (essay.id === id) {\n      essay.score = score;\n    }\n  }\n  return copy;', why: 'The list is new, but the essays inside it are the same objects. The copy is one level deep.' },
      { from: 'essay.id === id ? { ...essay, score: score } : essay', to: '({ ...essay, score: score })', why: 'Every essay gets the new score.' },
    ],
  },
  {
    id: 'count-by-band', n: 4, title: 'Count essays by band', startDay: 15, targetMinutes: 8, language: 'js', file: 'count-by-band.js',
    spec: 'Write `countByBand(essays)`. Each essay has a `band`, such as `"high"` or `"low"`.\n\n- It gives back an object with one number for each band, such as `{ high: 2, low: 1 }`.\n- Only bands that appear are in the object. An empty list gives `{}`.\n\nTo use a name that is in a variable, write square brackets: `counts[essay.band]`.',
    csharp: 'This is a `Dictionary<string, int>`, or `GroupBy` with `Count`.',
    exports: ['countByBand'],
    solution: `function countByBand(essays) {
  const counts = {};
  for (const essay of essays) {
    if (counts[essay.band] === undefined) {
      counts[essay.band] = 0;
    }
    counts[essay.band] = counts[essay.band] + 1;
  }
  return counts;
}
`,
    check: `Paste this under your function and run the file with \`node\`. Every line must print \`true\`.

\`\`\`js
const counts = countByBand([{ band: "high" }, { band: "low" }, { band: "high" }]);
console.log(counts.high === 2);
console.log(counts.low === 1);
console.log(counts.middle === undefined);
\`\`\``,
    test: { file: 'count-by-band.test.js', code: `import { expect, test } from "vitest";
import { countByBand } from "./count-by-band";

test("counts each band", () => {
  const essays = [{ band: "high" }, { band: "low" }, { band: "high" }];
  expect(countByBand(essays)).toEqual({ high: 2, low: 1 });
});

test("an empty list has no bands", () => {
  expect(countByBand([])).toEqual({});
});
` },
    wrong: [
      { from: '    if (counts[essay.band] === undefined) {\n      counts[essay.band] = 0;\n    }\n', to: '', why: 'The first time, `undefined + 1` gives `NaN`, and it stays `NaN`.' },
      { from: 'counts[essay.band] = counts[essay.band] + 1;', to: 'counts.band = counts[essay.band] + 1;', why: '`counts.band` is a property that is really called "band". Square brackets use the name inside the variable.' },
      { from: 'const counts = {};', to: 'const counts = { high: 0, middle: 0, low: 0 };', why: 'Bands that never appear are now in the object, with 0.' },
    ],
  },
  {
    id: 'label-form', n: 5, title: 'A labeled form in plain HTML', startDay: 17, targetMinutes: 8, language: 'html', file: 'hand-in.html',
    spec: 'Write a form for handing in an essay.\n\n- A one-line field labeled "Student name" that must be filled in.\n- A larger field labeled "Essay" that must be filled in.\n- A choice between "Homework" and "Exam practice", grouped under the title "Type". Only one can be chosen.\n- A "Hand in" button that sends the form.\n- Every field has a `name`.',
    solution: `<form>
  <p>
    <label for="student">Student name</label>
    <input id="student" name="student" required>
  </p>
  <p>
    <label for="essay">Essay</label>
    <textarea id="essay" name="essay" rows="10" required></textarea>
  </p>
  <fieldset>
    <legend>Type</legend>
    <label><input type="radio" name="type" value="homework" checked> Homework</label>
    <label><input type="radio" name="type" value="exam"> Exam practice</label>
  </fieldset>
  <button type="submit">Hand in</button>
</form>
`,
    check: `Open the file in your browser and try four things.

1. Click the words "Student name" and "Essay". The cursor must jump into the right field.
2. Choose "Homework", then "Exam practice". The first must switch off.
3. Click "Hand in" with an empty name. The browser must complain.
4. Do all of it again with only the keyboard.`,
    test: { file: 'hand-in.test.ts', code: `import { screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import page from "./hand-in.html?raw";

beforeEach(() => {
  document.body.innerHTML = page;
});

test("both text fields have a label and must be filled in", () => {
  expect(screen.getByRole("textbox", { name: "Student name" })).toBeRequired();
  expect(screen.getByRole("textbox", { name: "Essay" })).toBeRequired();
});

test("only one type can be chosen", () => {
  expect(screen.getByRole("group", { name: "Type" })).toBeInTheDocument();
  const homework = screen.getByRole("radio", { name: "Homework" });
  const exam = screen.getByRole("radio", { name: "Exam practice" });
  exam.click();
  expect(exam).toBeChecked();
  expect(homework).not.toBeChecked();
});

test("the button sends the form, and every field has a name", () => {
  expect(screen.getByRole("button", { name: "Hand in" })).toHaveProperty("type", "submit");
  for (const field of document.querySelectorAll("input, textarea")) {
    expect(field).toHaveAttribute("name");
  }
});
` },
    wrong: [
      { from: '    <label for="student">Student name</label>\n    <input id="student" name="student" required>', to: '    <input id="student" name="student" placeholder="Student name:" required>', why: 'A placeholder is not a label. It disappears when you type, and clicking next to the field does nothing.' },
      { from: '<input type="radio" name="type" value="exam">', to: '<input type="radio" name="exam" value="exam">', why: 'Radio buttons belong together only when they share one `name`. Here both can be on.' },
      { from: '<button type="submit">', to: '<button type="button">', why: 'A button with `type="button"` does nothing by itself. It does not send the form.' },
    ],
  },
  {
    id: 'request-data', n: 6, title: 'Request data and handle a failure', startDay: 23, targetMinutes: 10, language: 'js', file: 'load-essays.js',
    spec: 'Write `loadEssays(url)`. It requests a JSON file that contains a list of essays, and always gives back an object with two fields.\n\n- It worked: `{ essays: [...], error: null }`.\n- The server said no: `{ essays: [], error: "Server said 404" }`, with the real status number.\n- There was no reply, or it was not JSON: `{ essays: [], error: "Could not load" }`.',
    csharp: 'Like `HttpClient` with `EnsureSuccessStatusCode()` inside a `try`, except that `fetch` never throws for a 404.',
    exports: ['loadEssays'],
    solution: `async function loadEssays(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return { essays: [], error: "Server said " + response.status };
    }
    const essays = await response.json();
    return { essays: essays, error: null };
  } catch (error) {
    return { essays: [], error: "Could not load" };
  }
}
`,
    check: `Paste this under your function and run the file with \`node\`. It replaces \`fetch\` with a fake one, so no server is needed. Every line must print \`true\`.

\`\`\`js
async function check() {
  globalThis.fetch = async (url) => ({ ok: url === "good", status: url === "good" ? 200 : 404, json: async () => [{ id: 1 }] });
  const good = await loadEssays("good");
  console.log(good.essays.length === 1 && good.error === null);
  console.log((await loadEssays("missing")).error === "Server said 404");
  globalThis.fetch = async () => { throw new Error("offline"); };
  console.log((await loadEssays("good")).error === "Could not load");
}
check();
\`\`\``,
    test: { file: 'load-essays.test.js', code: `import { afterEach, expect, test, vi } from "vitest";
import { loadEssays } from "./load-essays";

afterEach(() => vi.unstubAllGlobals());

test("gives back the essays", async () => {
  vi.stubGlobal("fetch", async () => new Response('[{ "id": 1 }]'));
  expect(await loadEssays("/essays.json")).toEqual({ essays: [{ id: 1 }], error: null });
});

test("reports a reply that says no", async () => {
  vi.stubGlobal("fetch", async () => new Response("[]", { status: 404 }));
  expect(await loadEssays("/nothing.json")).toEqual({ essays: [], error: "Server said 404" });
});

test("reports no reply, and a reply that is not JSON", async () => {
  vi.stubGlobal("fetch", async () => { throw new TypeError("Failed to fetch"); });
  expect(await loadEssays("/essays.json")).toEqual({ essays: [], error: "Could not load" });
  vi.stubGlobal("fetch", async () => new Response("<h1>Hello</h1>"));
  expect(await loadEssays("/essays.json")).toEqual({ essays: [], error: "Could not load" });
});
` },
    wrong: [
      { from: '    if (!response.ok) {\n      return { essays: [], error: "Server said " + response.status };\n    }\n', to: '', why: 'A 404 is still a reply. `fetch` does not throw, so the error is never reported.' },
      { from: 'const essays = await response.json();', to: 'const essays = response.json();', why: 'Without `await`, `essays` is a promise, not a list.' },
      { from: '  try {\n    const response = await fetch(url);', to: '  const response = await fetch(url);\n  try {', why: 'The request is outside `try`, so being offline still crashes the caller.' },
    ],
  },
  {
    id: 'type-a-record', n: 7, title: 'Give types to a messy record', startDay: 26, targetMinutes: 8, language: 'ts', file: 'score-text.ts',
    spec: 'Two things are wrong with the record below, and JavaScript says nothing.\n\n- Write `type Essay`: an `id` (number), a `title`, a `status` that can only be `"waiting"`, `"approved"` or `"returned"`, and a `score` that may be missing.\n- Write `scoreText(essay)`: "No score yet" when the score is missing, otherwise the score like "72 / 100".\n- A score of 0 is a score.',
    csharp: '`score?: number` is close to `int? Score`, and the short list of texts does the job of an `enum`.',
    given: { file: 'messy.js', code: `const essay = { id: "1", title: "My city", status: "aproved", score: 0 };
` },
    exports: ['type Essay', 'scoreText'],
    solution: `type Essay = {
  id: number;
  title: string;
  status: "waiting" | "approved" | "returned";
  score?: number;
};

function scoreText(essay: Essay): string {
  if (essay.score === undefined) {
    return "No score yet";
  }
  return essay.score + " / 100";
}
`,
    check: `Paste this under your code and run it with \`npx tsx score-text.ts\`. Both lines must print \`true\`.

\`\`\`ts
console.log(scoreText({ id: 1, title: "My city", status: "waiting" }) === "No score yet");
console.log(scoreText({ id: 1, title: "My city", status: "approved", score: 0 }) === "0 / 100");
\`\`\`

Then paste the messy record into \`scoreText( )\`. Your editor must underline both mistakes.`,
    test: { file: 'score-text.test.ts', code: `import { expect, test } from "vitest";
import { scoreText, type Essay } from "./score-text";

const essay: Essay = { id: 1, title: "My city", status: "waiting" };

test("says when there is no score", () => {
  expect(scoreText(essay)).toBe("No score yet");
});

test("a score of 0 is a score", () => {
  expect(scoreText({ ...essay, score: 0 })).toBe("0 / 100");
});

// This part is checked by "npx tsc -b", not by the test run.
// Each comment says that the next line must be a type error.
test("wrong records do not compile", () => {
  // @ts-expect-error: this status is misspelled
  scoreText({ id: 1, title: "My city", status: "aproved" });
  // @ts-expect-error: an id is a number
  scoreText({ id: "1", title: "My city", status: "waiting" });
  // @ts-expect-error: the title is missing
  scoreText({ id: 1, status: "waiting" });
});
` },
    wrong: [
      { from: 'if (essay.score === undefined)', to: 'if (!essay.score)', why: '0 counts as false, so a score of 0 becomes "No score yet".' },
      { from: 'status: "waiting" | "approved" | "returned";', to: 'status: string;', why: 'Any text is allowed again, so "aproved" goes through. Run `npx tsc -b` to see the test complain.' },
      { from: 'id: number;', to: 'id: any;', why: '`any` accepts everything, so the text "1" goes through. Run `npx tsc -b` to see the test complain.' },
    ],
  },
  {
    id: 'essay-list', n: 8, title: 'A React list with keys and an empty state', startDay: 33, targetMinutes: 8, language: 'tsx', file: 'essay-list.tsx',
    spec: 'Write a component `EssayList` that takes `essays` as a prop.\n\n- Each essay is a list item with a checkbox. The checkbox is labeled with the title.\n- The student\'s name is shown next to it.\n- With no essays, it shows "No essays yet." and no list.\n- When an essay leaves the list, the ticks of the others stay where they belong.',
    given: { file: 'essay-list.tsx', code: `type Essay = { id: number; title: string; student: string };
` },
    solution: `type Essay = { id: number; title: string; student: string };

export default function EssayList({ essays }: { essays: Essay[] }) {
  if (essays.length === 0) {
    return <p>No essays yet.</p>;
  }
  return (
    <ul>
      {essays.map((essay) => (
        <li key={essay.id}>
          <label>
            <input type="checkbox" /> {essay.title}
          </label>
          <span> by {essay.student}</span>
        </li>
      ))}
    </ul>
  );
}
`,
    test: { file: 'essay-list.test.tsx', code: `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import EssayList from "./essay-list";

const city = { id: 1, title: "My city", student: "An" };
const job = { id: 2, title: "My job", student: "Binh" };

test("shows every essay and its student", () => {
  render(<EssayList essays={[city, job]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByRole("checkbox", { name: "My city" })).toBeInTheDocument();
  expect(screen.getByText(/Binh/)).toBeInTheDocument();
});

test("says when there is nothing to show", () => {
  const { container } = render(<EssayList essays={[]} />);
  expect(container).toHaveTextContent(/^No essays yet\\.$/);
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("a tick stays with its essay when another one leaves", async () => {
  const { rerender } = render(<EssayList essays={[city, job]} />);
  await userEvent.click(screen.getByRole("checkbox", { name: "My job" }));
  rerender(<EssayList essays={[job]} />);
  expect(screen.getByRole("checkbox", { name: "My job" })).toBeChecked();
});
` },
    wrong: [
      { from: 'essays.map((essay) => (\n        <li key={essay.id}>', to: 'essays.map((essay, index) => (\n        <li key={index}>', why: 'The position is not the essay. When the first one leaves, the tick stays in place 2, and place 2 is gone.' },
      { from: '  if (essays.length === 0) {\n    return <p>No essays yet.</p>;\n  }\n', to: '', why: 'An empty list shows an empty page. Nobody can tell "nothing here" from "broken".' },
    ],
  },
  {
    id: 'comment-form', n: 9, title: 'A React form with one rule', startDay: 39, targetMinutes: 12, language: 'tsx', file: 'comment-form.tsx',
    spec: 'Write a component `CommentForm` with one prop, `onSend`, a function that receives the text.\n\n- A larger text field labeled "Comment" and a button "Send".\n- Spaces at the start and the end do not count, and are not sent.\n- Fewer than 10 characters: show "Write at least 10 characters." and do not call `onSend`.\n- Otherwise: call `onSend` with the text, empty the field, and remove the message.\n- The page must not reload.',
    solution: `import { useState } from "react";

export default function CommentForm({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const comment = text.trim();
    if (comment.length < 10) {
      setError("Write at least 10 characters.");
      return;
    }
    onSend(comment);
    setText("");
    setError("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="comment">Comment</label>
      <textarea
        id="comment"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {error !== "" && <p role="alert">{error}</p>}
      <button type="submit">Send</button>
    </form>
  );
}
`,
    test: { file: 'comment-form.test.tsx', code: `import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import CommentForm from "./comment-form";

const field = () => screen.getByRole("textbox", { name: "Comment" });
const send = () => userEvent.click(screen.getByRole("button", { name: "Send" }));

test("sends the text without outer spaces, then empties the field", async () => {
  const onSend = vi.fn();
  render(<CommentForm onSend={onSend} />);
  await userEvent.type(field(), "  Good second paragraph.  ");
  await send();
  expect(onSend).toHaveBeenCalledExactlyOnceWith("Good second paragraph.");
  expect(field()).toHaveValue("");
});

test("refuses a short comment, even when spaces make it look longer", async () => {
  const onSend = vi.fn();
  render(<CommentForm onSend={onSend} />);
  await userEvent.type(field(), "Good          ");
  await send();
  expect(onSend).not.toHaveBeenCalled();
  expect(screen.getByText("Write at least 10 characters.")).toBeInTheDocument();
});

test("removes the message after a good comment", async () => {
  render(<CommentForm onSend={() => {}} />);
  await send();
  await userEvent.type(field(), "Good second paragraph.");
  await send();
  expect(screen.queryByText("Write at least 10 characters.")).not.toBeInTheDocument();
});

test("does not reload the page", () => {
  render(<CommentForm onSend={() => {}} />);
  const notPrevented = fireEvent.submit(field().closest("form")!);
  expect(notPrevented).toBe(false);
});
` },
    wrong: [
      { from: '    event.preventDefault();\n', to: '    void event;\n', why: 'Without `event.preventDefault()`, the browser sends the form itself and reloads the page. All state is lost.' },
      { from: 'if (comment.length < 10)', to: 'if (text.length < 10)', why: 'The rule checks the text with its spaces, so ten spaces count as a comment.' },
      { from: '    setText("");\n    setError("");\n', to: '    setText("");\n', why: 'The old message stays on the screen after a good comment.' },
    ],
  },
  {
    id: 'filter-and-sort', n: 10, title: 'Filter and sort without extra state', startDay: 44, targetMinutes: 12, language: 'tsx', file: 'essay-search.tsx',
    spec: 'Write a component `EssaySearch` that takes `essays` as a prop.\n\n- A field labeled "Search". Capitals do not matter.\n- Only essays whose title contains the text are shown, sorted by title.\n- When nothing matches, it shows "Nothing matches."\n- When the parent passes new essays, they appear.\n- The list you were given must not change.\n\nThink first: what is the one thing this component has to remember?',
    given: { file: 'essay-search.tsx', code: `type Essay = { id: number; title: string };
` },
    solution: `import { useState } from "react";

type Essay = { id: number; title: string };

export default function EssaySearch({ essays }: { essays: Essay[] }) {
  const [query, setQuery] = useState("");

  const shown = essays
    .filter((essay) => essay.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <section>
      <label>
        Search{" "}
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {shown.length === 0 ? (
        <p>Nothing matches.</p>
      ) : (
        <ul>
          {shown.map((essay) => (
            <li key={essay.id}>{essay.title}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
`,
    test: { file: 'essay-search.test.tsx', code: `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import EssaySearch from "./essay-search";

const essays = [
  { id: 1, title: "My job" },
  { id: 2, title: "A city by the sea" },
  { id: 3, title: "My City" },
];
const titles = () => screen.queryAllByRole("listitem").map((item) => item.textContent);
const search = (text: string) => userEvent.type(screen.getByRole("textbox", { name: "Search" }), text);

test("sorts by title and does not change the list it was given", () => {
  render(<EssaySearch essays={essays} />);
  expect(titles()).toEqual(["A city by the sea", "My City", "My job"]);
  expect(essays.map((essay) => essay.id)).toEqual([1, 2, 3]);
});

test("filters without looking at capitals", async () => {
  render(<EssaySearch essays={essays} />);
  await search("CITY");
  expect(titles()).toEqual(["A city by the sea", "My City"]);
});

test("says when nothing matches", async () => {
  render(<EssaySearch essays={essays} />);
  await search("holiday");
  expect(titles()).toEqual([]);
  expect(screen.getByText("Nothing matches.")).toBeInTheDocument();
});

test("shows new essays from the parent", () => {
  const { rerender } = render(<EssaySearch essays={essays} />);
  rerender(<EssaySearch essays={[...essays, { id: 4, title: "Zoo" }]} />);
  expect(titles()).toContain("Zoo");
});
` },
    wrong: [
      { from: '  const shown = essays\n    .filter((essay) => essay.title.toLowerCase().includes(query.toLowerCase()))\n    .sort((a, b) => a.title.localeCompare(b.title));', to: '  const shown = essays\n    .sort((a, b) => a.title.localeCompare(b.title))\n    .filter((essay) => essay.title.toLowerCase().includes(query.toLowerCase()));', why: '`sort` changes the list it is called on. After `filter` it is safe, because `filter` made a new list. Here it sorts the parent\'s list.' },
      { from: '  const shown = essays\n', to: '  const [all] = useState(essays);\n  const shown = all\n', why: 'The prop is copied into state once. New essays from the parent never appear.' },
      { from: 'includes(query.toLowerCase())', to: 'includes(query)', why: 'A search for "CITY" finds nothing.' },
    ],
  },
  {
    id: 'load-in-react', n: 11, title: 'Load data in React', startDay: 52, targetMinutes: 15, language: 'tsx', file: 'class-essays.tsx',
    spec: 'Write a component `ClassEssays` that takes `classId` as a prop and requests `/classes/` + `classId` + `.json`, a list of essays.\n\n- While it waits: "Loading..."\n- It worked: the titles, in a list.\n- The server said no, or did not answer: "Could not load the essays."\n- When `classId` changes, it loads the new class, and a late reply for the old class is ignored.',
    csharp: 'The late reply is the problem that a `CancellationToken` solves in C#.',
    given: { file: 'class-essays.tsx', code: `type Essay = { id: number; title: string };
` },
    solution: `import { useEffect, useState } from "react";

type Essay = { id: number; title: string };
type Loading =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; essays: Essay[] };

export default function ClassEssays({ classId }: { classId: string }) {
  const [state, setState] = useState<Loading>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    async function load() {
      setState({ status: "loading" });
      try {
        const response = await fetch("/classes/" + classId + ".json");
        if (!response.ok) {
          throw new Error("Server said " + response.status);
        }
        const essays: Essay[] = await response.json();
        if (!ignore) {
          setState({ status: "ready", essays: essays });
        }
      } catch {
        if (!ignore) {
          setState({ status: "failed" });
        }
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [classId]);

  if (state.status === "loading") {
    return <p>Loading...</p>;
  }
  if (state.status === "failed") {
    return <p>Could not load the essays.</p>;
  }
  return (
    <ul>
      {state.essays.map((essay) => (
        <li key={essay.id}>{essay.title}</li>
      ))}
    </ul>
  );
}
`,
    test: { file: 'class-essays.test.tsx', code: `import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import ClassEssays from "./class-essays";

// A fake network: each request waits until the test answers it.
let waiting: Record<string, (reply: Response | Error) => void> = {};
const answer = (classId: string, reply: Response | Error) =>
  act(async () => waiting["/classes/" + classId + ".json"](reply));
const essays = (title: string) => new Response(JSON.stringify([{ id: 1, title }]));

beforeEach(() => {
  waiting = {};
  vi.stubGlobal("fetch", (url: string) => new Promise<Response>((resolve, reject) => {
    waiting[url] = (reply) => (reply instanceof Error ? reject(reply) : resolve(reply));
  }));
});
afterEach(() => vi.unstubAllGlobals());

test("shows that it is loading, then the essays", async () => {
  render(<ClassEssays classId="a" />);
  expect(screen.getByText("Loading...")).toBeInTheDocument();
  await answer("a", essays("My city"));
  expect(screen.getByRole("listitem")).toHaveTextContent("My city");
  expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
});

test("reports a server that says no", async () => {
  render(<ClassEssays classId="a" />);
  await answer("a", new Response("[]", { status: 500 }));
  expect(screen.getByText("Could not load the essays.")).toBeInTheDocument();
});

test("reports a request with no reply", async () => {
  render(<ClassEssays classId="a" />);
  await answer("a", new TypeError("Failed to fetch"));
  expect(screen.getByText("Could not load the essays.")).toBeInTheDocument();
});

test("loads the new class and ignores a late reply for the old one", async () => {
  const { rerender } = render(<ClassEssays classId="a" />);
  rerender(<ClassEssays classId="b" />);
  await answer("b", essays("From class B"));
  await answer("a", essays("From class A"));
  expect(screen.getByRole("listitem")).toHaveTextContent("From class B");
});
` },
    wrong: [
      { from: '    return () => {\n      ignore = true;\n    };\n', to: '    if (ignore) ignore = false;\n', why: 'Without `return () => { ignore = true; }`, the slower reply wins, even when it is for the class you already left.' },
      { from: '  }, [classId]);', to: '  }, []);', why: 'The effect runs only once. Choosing another class changes nothing.' },
      { from: '        if (!response.ok) {\n          throw new Error("Server said " + response.status);\n        }\n', to: '', why: 'An error from the server is shown as an empty list.' },
    ],
  },
  {
    id: 'test-a-component', n: 12, title: 'Test a component', startDay: 57, targetMinutes: 12, language: 'tsx', file: 'score-editor.test.tsx',
    spec: 'The component below lets a teacher correct a score from 0 to 100. Write its test file.\n\n- A good score is saved, as a number.\n- 0 and 100 are both allowed.\n- 101, and an empty field, are refused with a message and not saved.\n\nThen break the component in each way listed under **Common mistakes**. Your test must fail every time.',
    given: { file: 'score-editor.tsx', code: `import { useState } from "react";

type Props = { score: number; onSave: (score: number) => void };

export default function ScoreEditor({ score, onSave }: Props) {
  const [text, setText] = useState(String(score));
  const [error, setError] = useState("");

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = Number(text);
    if (text.trim() === "" || Number.isNaN(next) || next < 0 || next > 100) {
      setError("Write a score from 0 to 100.");
      return;
    }
    setError("");
    onSave(next);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Score{" "}
        <input value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      {error !== "" && <p role="alert">{error}</p>}
      <button type="submit">Save</button>
    </form>
  );
}
` },
    solution: `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import ScoreEditor from "./score-editor";

async function save(text: string) {
  const onSave = vi.fn();
  render(<ScoreEditor score={50} onSave={onSave} />);
  const field = screen.getByRole("textbox", { name: "Score" });
  await userEvent.clear(field);
  if (text !== "") {
    await userEvent.type(field, text);
  }
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  return onSave;
}

test("saves a good score as a number", async () => {
  const onSave = await save("82");
  expect(onSave).toHaveBeenCalledExactlyOnceWith(82);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test.each(["0", "100"])("allows %s", async (text) => {
  const onSave = await save(text);
  expect(onSave).toHaveBeenCalledExactlyOnceWith(Number(text));
});

test.each(["101", "-1", ""])("refuses '%s'", async (text) => {
  const onSave = await save(text);
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent("Write a score from 0 to 100.");
});
`,
    wrong: [
      { from: 'next > 100', to: 'next >= 100', why: 'A perfect score is refused. Only a test at the edge notices.' },
      { from: 'text.trim() === "" || ', to: '', why: '`Number("")` is 0, so an empty field saves a score of 0.' },
      { from: '      setError("Write a score from 0 to 100.");\n      return;\n', to: '      setError("Write a score from 0 to 100.");\n', why: 'The message appears, and the wrong score is saved as well. A test that only looks for the message passes.' },
    ],
  },
];

export const exerciseById = new Map(exercises.map(exercise => [exercise.id, exercise]));

/** The code with one of its mistakes put in, and the file that changes. */
export function wrongVersion(exercise: Exercise, index: number): string {
  const { from, to } = exercise.wrong[index];
  return (exercise.test ? exercise.solution : exercise.given!.code).replace(from, () => to);
}
/** The solution as its test file imports it. */
export const withExports = (exercise: Exercise, code: string): string => (exercise.exports ?? []).reduce((text, name) =>
  name.startsWith('type ') ? text.replace(`${name} =`, `export ${name} =`) : text.replace(new RegExp(`^(async )?function ${name}\\b`, 'mu'), match => `export ${match}`), code);
