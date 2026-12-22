import type { Prediction } from './types';

/** Code to predict before running it. The tests run every JavaScript one; scripts/verify-react-course.ts runs the React ones. */
export const predictions: Prediction[] = [
  { id: 'p-print', title: 'Three printed lines', language: 'js', ask: 'What are the three printed lines?',
    code: `console.log("Essay", 1);
console.log(2 + 3);
console.log("2 + 3");
`,
    output: ['Essay 1', '5', '2 + 3'],
    why: ['Two values, printed with a space between them.', 'Without quotes it is arithmetic.', 'With quotes it is text. JavaScript does not look inside.'] },
  { id: 'p-compare', title: 'Numbers and text', language: 'js', ask: 'What are the five printed lines?',
    code: `const passMark = 50;
let score = 40;
score = score + 5;
console.log(score);
console.log(score === 45);
console.log(score >= passMark);
console.log("Score: " + score + 5);
console.log(score === "45");
`,
    output: ['45', 'true', 'false', 'Score: 455', 'false'],
    why: ['A `let` can change.', 'Same value, same type.', '45 is not at least 50.', 'It starts with text, so each `+` joins text: "Score: 45", then "5".', 'A number and a text are never `===`.'] },
  { id: 'p-references', title: 'Two names for one object', language: 'js', ask: 'Draw the boxes and arrows first. What are the five printed lines?',
    code: `const first = { title: "My city", score: 70 };
const second = first;
const third = { ...first };
second.score = 75;
third.score = 90;
console.log(first.score);
console.log(second.score);
console.log(third.score);
console.log(first === second);
console.log(first === third);
`,
    output: ['75', '75', '90', 'true', 'false'],
    why: ['`second` is another name for the same object, so changing it changes `first`.', 'The same object again.', '`third` is a new object, made with the three dots.', 'One object, two names.', 'Two objects. It would be `false` even if every value were equal.'] },
  { id: 'p-map', title: 'What `map` leaves alone', language: 'js', ask: 'What are the five printed lines?',
    code: `const scores = [45, 60, 80];
const lowered = scores.map((score) => score - 5);
const passed = scores.filter((score) => score >= 50);
console.log(lowered.length);
console.log(scores[0]);
console.log(lowered[0]);
console.log(passed.length);
console.log(scores.length);
`,
    output: ['3', '45', '40', '2', '3'],
    why: ['`map` always gives back as many items as it got.', 'The original list did not change.', 'The new list has the new values.', 'Only 60 and 80 are at least 50.', '`filter` made a new list too.'] },
  { id: 'p-logic', title: 'Which side wins', language: 'js', ask: 'What are the six printed lines?',
    code: `const score = 0;
const name = "";
console.log(score || 50);
console.log(name || "No name");
console.log(5 && 10);
console.log(10 + 2 * 3);
console.log(10 % 3);
console.log(!score);
`,
    output: ['50', 'No name', '10', '16', '1', 'true'],
    why: ['0 counts as false, so `||` gives the other side. A real score of 0 just disappeared.', 'Empty text counts as false.', '5 counts as true, so `&&` gives the second value, not `true`.', 'Multiplication first, as in mathematics.', 'What is left after dividing 10 by 3.', '0 counts as false, and `!` turns it around.'] },
  { id: 'p-loop', title: 'The loop that runs too far', language: 'js', ask: 'What are the four printed lines, and which character causes the strange one?',
    code: `const titles = ["My city", "My job", "My hobby"];
for (let i = 0; i <= titles.length; i++) {
  console.log(titles[i]);
}
`,
    output: ['My city', 'My job', 'My hobby', 'undefined'],
    why: ['Positions start at 0.', 'Position 1.', 'Position 2, the last one.', 'The `=` in `<=` causes it. `i` reaches 3, and there is no position 3. C# would throw an error; JavaScript gives `undefined`.'] },
  { id: 'p-copies', title: 'Copied or shared', language: 'js', ask: 'Draw the boxes and arrows first. What are the six printed lines?',
    code: `const essay = { title: "My city", student: { name: "An" }, tags: ["home"] };
const copy = { ...essay, title: "Cities" };
copy.student.name = "Binh";
const list = [...essay.tags, "travel"];
console.log(copy.title);
console.log(essay.student.name);
console.log(list.length);
console.log(copy.student === essay.student);
console.log(typeof list);
console.log(Array.isArray(list));
`,
    output: ['Cities', 'Binh', '2', 'true', 'object', 'true'],
    why: ['The later `title` wins.', 'The copy is one level deep. Both essays share one student object.', 'A new list with one more item. `essay.tags` still has one.', 'The same student object, so `true`.', 'For `typeof`, a list is an object.', 'This is how you ask whether something is a list.'] },
  { id: 'p-order', title: 'Six lines in order', language: 'js', ask: 'In which order do the six lines print?',
    code: `function wait(milliseconds) {
  return new Promise((done) => setTimeout(done, milliseconds));
}

async function load(name, milliseconds) {
  console.log("ask " + name);
  await wait(milliseconds);
  console.log("got " + name);
}

console.log("start");
load("slow essay", 200);
load("fast essay", 50);
console.log("end");
`,
    output: ['start', 'ask slow essay', 'ask fast essay', 'end', 'got fast essay', 'got slow essay'],
    why: ['Ordinary code runs from top to bottom.', 'An `async` function starts at once and runs until its first `await`.', 'Nobody waited for the slow one, so the fast one starts too.', 'Nobody waited for this one either.', 'Its 50 milliseconds end first.', 'The slow one arrives last, although it was asked first.'] },
  { id: 'p-checkpoint', title: 'Checkpoint 1: eight lines', language: 'js', ask: 'What are the eight printed lines? Count your correct answers. You need 6.',
    code: `const essays = [
  { id: 1, score: 40 },
  { id: 2, score: 70 },
  { id: 3, score: 0 },
];
const first = essays[0];
const copy = { ...first };
first.score = 50;
const raised = essays.map((essay) => essay.score + 10);
let zeros = 0;
for (const essay of essays) {
  if (essay.score === 0) {
    zeros = zeros + 1;
  }
}
console.log(essays[0].score);
console.log(copy.score);
console.log(raised.length);
console.log(essays.filter((essay) => essay.score >= 50).length);
console.log(essays[2].score || "no score");
console.log(zeros);
console.log(essays.length);
console.log(copy === first);
`,
    output: ['50', '40', '3', '2', 'no score', '1', '3', 'false'],
    why: ['`first` is another name for the essay in the list.', 'The copy was made before the change.', '`map` keeps the number of items.', '50 and 70. The first score was changed to 50.', '0 counts as false, so `||` gives the text. That is a bug waiting to happen.', 'Only the third essay has 0.', '`map` and `filter` left the list alone.', 'Two different objects.'] },
  { id: 'p-boxes', title: 'How wide are three boxes?', language: 'css', ask: 'How wide is each box on the screen, from the outside of its left border to the outside of its right border?',
    code: `.first {
  width: 200px;
  padding: 20px;
  border: 2px solid;
}

.second {
  width: 200px;
  padding: 20px;
  border: 2px solid;
  box-sizing: border-box;
}

.third {
  width: 200px;
  margin: 20px;
}
`,
    output: ['244px', '200px', '200px'],
    why: ['By default, `width` is only the content. Add 20 and 2 on each side: 200 + 40 + 4.', 'With `border-box`, the width includes padding and border. This is why most projects switch it on everywhere.', 'A margin is outside the box. It pushes neighbors away and does not make the box wider.'] },
  { id: 'p-json', title: 'What survives a trip through JSON', language: 'js', ask: 'What are the four printed lines?',
    code: `const essay = { title: "My city", score: undefined, tags: ["home", "travel"] };
const text = JSON.stringify(essay);
const again = JSON.parse(text);
console.log(typeof text);
console.log(again.tags[1]);
console.log(again === essay);
console.log(text);
`,
    output: ['string', 'travel', 'false', '{"title":"My city","tags":["home","travel"]}'],
    why: ['JSON is only text.', '`JSON.parse` builds real objects and lists again.', 'They are new ones. Nothing is shared with the original.', 'JSON has no `undefined`, so `score` is gone without a warning.'] },
  { id: 'p-zero', title: 'What `&&` shows', language: 'tsx', shown: 'page', ask: 'What do the two lines on the page say?',
    code: `function Score({ score }: { score: number }) {
  return <p>Score: {score && <b>{score} points</b>}</p>;
}

export default function App() {
  return (
    <main>
      <Score score={70} />
      <Score score={0} />
    </main>
  );
}
`,
    output: ['Score: 70 points', 'Score: 0'],
    why: ['70 counts as true, so `&&` gives the second part.', '0 counts as false, so `&&` gives 0 itself, and React shows numbers. The word "points" is missing. Compare instead: `score > 0 && ...`, or use `? :`.'] },
  { id: 'p-snapshot', title: 'What a click prints', language: 'tsx', shown: 'log', clicks: 1, ask: 'The page opens and you click once. Which three lines are printed, in order? (While you develop, the Vite starter renders everything twice. Count each render once.)',
    code: `import { useState } from "react";

export default function ScoreButton() {
  const [score, setScore] = useState(50);
  console.log("render " + score);

  function handleClick() {
    setScore(score + 5);
    console.log("click " + score);
  }

  return <button onClick={handleClick}>+5</button>;
}
`,
    output: ['render 50', 'click 50', 'render 55'],
    why: ['The first render.', '`setScore` asks for a new render. The `score` in this click still belongs to the old one, so it is 50.', 'The new render has the new value.'] },
  { id: 'p-reducer', title: 'Three steps through a reducer', language: 'js', ask: 'What are the four printed lines?',
    code: `function reducer(essay, action) {
  switch (action.type) {
    case "corrected":
      return { ...essay, score: action.score };
    case "approved":
      return essay.score === null ? essay : { ...essay, status: "approved" };
    default:
      return essay;
  }
}

const start = { status: "waiting", score: null };
const one = reducer(start, { type: "approved" });
const two = reducer(one, { type: "corrected", score: 0 });
const three = reducer(two, { type: "approved" });
console.log(one.status);
console.log(one === start);
console.log(three.status);
console.log(start.score);
`,
    output: ['waiting', 'true', 'approved', 'null'],
    why: ['There is no score yet, so the step is refused.', 'A refused step gives back the same object. React sees no change and does nothing.', 'A score of 0 is a score, because the check compares with `null`.', 'No step ever changed the object it started from.'] },
  { id: 'p-effect', title: 'When an effect cleans up', language: 'tsx', shown: 'log', clicks: 1, ask: 'The page opens and you click once. Which five lines are printed, in order? (Leave out the extra lines you see while developing.)',
    code: `import { useEffect, useState } from "react";

export default function Reader() {
  const [id, setId] = useState(1);
  console.log("render " + id);

  useEffect(() => {
    console.log("open " + id);
    return () => console.log("close " + id);
  }, [id]);

  return <button onClick={() => setId(id + 1)}>Next essay</button>;
}
`,
    output: ['render 1', 'open 1', 'render 2', 'close 1', 'open 2'],
    why: ['React renders first.', 'The effect runs after the render.', 'The click asks for a new render.', 'Before the effect runs again, React cleans up the old one, with the old value.', 'Then it runs with the new value.'] },
];
export const predictionById = new Map(predictions.map(prediction => [prediction.id, prediction]));
