import type { InterviewLessonSet } from '../../interview/lesson-types';

/** Weeks 1 and 2: the three ideas the level check showed were missing. */
export const javascriptLessons: InterviewLessonSet = {
  'rx-read-code': {
    minutes: 10,
    problem: `An agent wrote these lines to print a label in capitals.

\`\`\`js
const title = "My city";
let label = "Essay: " + title;
label.toUpperCase();
console.log(label);
\`\`\`

It looks fine. The word \`toUpperCase\` is right there. But it prints \`Essay: My city\`, with no capitals at all.

You will read much more code than you write in this course, so let's build one habit now: a way to read a few lines and know what they do, before you run them.`,
    sections: [
      {
        title: 'Three questions for every line',
        body: `Go line by line and ask:

1. **What does each name hold right now?** Not what the name suggests. What it really holds.
2. **Does this line change something, or does it only give back a value?**
3. **What reaches the screen?** Only \`console.log\` prints. Everything else is silent.

The second question catches the most bugs. A text value in JavaScript never changes. \`label.toUpperCase()\` builds a new text and gives it back. If nobody keeps that new text, it is gone. The line ran, did its job, and had no effect.

To keep it, somebody has to store it: \`label = label.toUpperCase();\`.

C# strings work the same way, so this may feel familiar.`,
      },
      {
        title: 'Write it down, do not hold it in your head',
        body: `Your head can follow three lines. It cannot follow ten. So use paper: one column for each name, one row for each line that changes something.

| After line | \`title\` | \`label\` |
|---|---|---|
| 1 | My city | |
| 2 | My city | Essay: My city |
| 3 | My city | Essay: My city |

Row 3 is the same as row 2. That is how you see that line 3 did nothing.

This feels slow at first. It is supposed to. After a few weeks you will do the short ones in your head, and keep the paper for the hard ones.`,
      },
    ],
    example: {
      title: 'Trace five lines on paper',
      steps: [
        `Here is the code. Do not run it yet. Draw two columns: \`student\` and \`line\`.

\`\`\`js
const student = "  An Nguyen ";
let line = student.trim();
line = line + " (" + line.length + ")";
student.toUpperCase();
console.log(line);
console.log(student.length);
\`\`\``,
        'Line 1: `student` holds the text with two spaces before it and one after it. Count the characters: 2, then 9 for the name with its space, then 1. That makes 12.',
        'Line 2: `trim()` gives back the text without the outer spaces, and `line` keeps it: `An Nguyen`. Did `student` change? No. Nobody stored anything in `student`.',
        'Line 3: read the right side first. `line.length` is 9. So `line` becomes `An Nguyen (9)`.',
        'Line 4: a new text in capitals is made and thrown away. Both columns stay the same.',
      ],
      result: `It prints \`An Nguyen (9)\` and then \`12\`.

If you wrote 9 for the last line, you followed the name \`trim\` and not the value. That is the mistake this habit prevents. Run the code now and check.`,
    },
    agentMistake: `Calling a method that gives back a new value, and not keeping the result:

\`\`\`js
title.trim();
title.toUpperCase();
\`\`\`

There is no error, and the names look right, so it is easy to accept. When you see a line that only calls a method, ask: who uses the result?`,
    verify: 'Print the value right after the line you doubt: `console.log(label)`. One extra line is faster than ten minutes of thinking.',
    misconception: { claim: 'If I can understand every word, I understand the code', correction: 'Understanding the words tells you what the writer wanted. Following the values tells you what happens. Bugs live in the gap between the two.' },
    recap: [
      'Ask what each name holds, whether the line changes something, and what reaches the screen.',
      'A text never changes. Methods such as `trim()` give back a new one.',
      'Write the values down when there are more than three lines.',
    ],
    checks: [
      { kind: 'quick', question: 'What does this print?\n\n```js\nconst name = "Binh";\nname.toUpperCase();\nconsole.log(name);\n```', answer: '`Binh`. The capitals were made and thrown away.' },
      { kind: 'scenario', question: 'An agent says: "I added `email.trim()`, so extra spaces are no longer a problem." The line is `email.trim();` alone. What do you ask it to change?', answer: 'The result is not kept. Ask for `email = email.trim();`, or for a new name that holds the clean text. Then print it once to be sure.' },
      { kind: 'transfer', question: 'You see `let total = price + tax;` and later `price = 20;`. Does `total` change?', answer: 'No. `total` was worked out once, on its own line, with the old price. It does not follow `price` afterward. Your table shows this: the row for `price = 20` changes one column only.' },
    ],
    sources: [{ title: 'MDN: Handling text', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Strings' }],
  },

  'rx-copy-or-change': {
    minutes: 14,
    problem: `A teacher corrects a score, and the page should show the old score next to the new one.

\`\`\`js
const draft = { title: "My city", score: 60 };
const corrected = draft;
corrected.score = 70;
console.log(draft.score);
\`\`\`

It prints 70. The old score is gone, although nobody touched \`draft\`.

You met this one in the level check. It is worth 14 minutes, because React is built on it: React decides whether to update the page by asking whether it got a new object or the same one as before.`,
    sections: [
      {
        title: 'A name is an arrow, not a box',
        body: `When you write \`const draft = { ... }\`, two things happen. JavaScript makes an object somewhere in memory. Then it makes the name \`draft\` point at it. That arrow is called a **reference**.

\`const corrected = draft;\` copies the arrow, not the object. Now two names point at one object:

\`\`\`text
draft ─────┐
           ├──▶ { title: "My city", score: 60 }
corrected ─┘
\`\`\`

So \`corrected.score = 70\` follows the arrow and changes the one object that both names share. C# classes do exactly the same.

And \`const\`? It protects the arrow. \`draft\` can never point at another object. The object itself can still change.`,
      },
      {
        title: 'Two kinds of lines',
        body: `Every line that deals with an object does one of two things.

**It changes the object that is already there.** You recognize it by a dot on the left side of the \`=\`:

\`\`\`js
corrected.score = 70;
\`\`\`

**It makes a new object.** You recognize it by the curly braces:

\`\`\`js
const corrected = { ...draft, score: 70 };
\`\`\`

Read the three dots as "everything from". So this line says: make a new object, with everything from \`draft\`, and then a \`score\` of 70. The later value wins, which is why \`score: 70\` comes after the dots.

In C# you may have seen the same idea with records: \`draft with { Score = 70 }\`.

Which kind is right? In React, almost always the second. The first is not forbidden in JavaScript, and inside a function that just made the object it is harmless. It becomes a bug when somebody else is still using the old one.`,
      },
      {
        title: 'Equal is not the same',
        body: `\`===\` between two objects does not compare what is inside. It asks: are these two arrows pointing at the same object?

\`\`\`js
const a = { score: 60 };
const b = { score: 60 };
console.log(a === b);
console.log(a === a);
\`\`\`

This prints \`false\` and then \`true\`. Two objects that look alike are still two objects.

This is the question React asks. Same arrow: "nothing changed, I can skip this." New arrow: "something changed, let me look." So if you change the old object and hand it back, React sees the same arrow and may do nothing at all.`,
      },
    ],
    example: {
      title: 'Draw the arrows',
      steps: [
        `Take paper. Every pair of braces is a box, and every name is an arrow.

\`\`\`js
const first = { title: "My job", score: 50 };
const second = first;
const third = { ...second, score: 80 };
second.score = 65;
console.log(first.score);
console.log(third.score);
console.log(first === second);
console.log(first === third);
\`\`\``,
        'Line 1: one box, with the arrow `first`.',
        'Line 2: no new braces, so no new box. A second arrow, `second`, points at the first box.',
        'Line 3: new braces, so a new box. Copy the title into it and write 80 as the score. The arrow `third` points at it.',
        'Line 4: a dot on the left of the `=`. Follow the arrow `second` to the first box, cross out 50, and write 65.',
      ],
      result: `It prints \`65\`, \`80\`, \`true\` and \`false\`.

\`first\` shows 65 because \`second\` is only another name for the same box. \`third\` was made before the change and has its own box, so it stays at 80. If your drawing has two boxes, your answers were right.`,
    },
    agentMistake: `A function that promises a new object and changes the old one on the way:

\`\`\`js
function withBonus(essay) {
  essay.score = essay.score + 5;
  return essay;
}
\`\`\`

It gives the right number back, so a quick test passes. But the caller's essay changed too. Look for a dot on the left of the \`=\`, on something the function received.`,
    verify: 'Keep the old object, call the function, then print the old one again. It must be unchanged. Printing `before === after` must give `false`.',
    misconception: { claim: '`const` means that the object cannot change', correction: '`const` fixes the name, not the object. `const essay = { score: 60 }; essay.score = 70;` runs without an error. Only `essay = somethingElse` is refused.' },
    recap: [
      'A name for an object is an arrow. Copying the name copies the arrow.',
      'A dot on the left of `=` changes the old object. Braces with `...` make a new one.',
      '`===` asks whether it is the same object, not whether it looks the same. React asks this too.',
    ],
    checks: [
      { kind: 'quick', question: 'Does `const copy = essay;` make a copy of the essay?', answer: 'No. It makes a second name for the same object. `const copy = { ...essay };` makes a new one.' },
      { kind: 'scenario', question: 'The page shows a list of essays. An agent changes a score with `essay.score = 80;`, and the page does not update. The value in memory really is 80. Why does nothing happen on the screen?', answer: 'The object is the same one as before. React compares the old and the new arrow, finds no difference, and sees no reason to draw the page again. The repair is a new object: `{ ...essay, score: 80 }`.' },
      { kind: 'transfer', question: 'An essay holds another object: `{ title: "My city", student: { name: "An" } }`. You copy it with `{ ...essay }` and write `copy.student.name = "Binh";`. What is `essay.student.name` now?', answer: '`Binh`. The three dots copy one level. Both essays have their own box, but in each box the arrow `student` points at the same student. You will practice this on day 12.' },
    ],
    sources: [
      { title: 'react.dev: Updating objects in state', url: 'https://react.dev/learn/updating-objects-in-state' },
      { title: 'MDN: Spread syntax', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax' },
    ],
  },

  'rx-run-order': {
    minutes: 23,
    problem: `An agent wrote this to load an essay and show its title. \`wait\` stands for a slow server.

\`\`\`js
const wait = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

let title = "nothing yet";

async function load() {
  await wait(100);
  title = "My city";
}

load();
console.log(title);
\`\`\`

It prints \`nothing yet\`. The function works, it was called, and it does set the title. So why is the title still empty on the last line?

Your level check stumbled here, and it stumbles most people. Once the rule is clear, though, it is only one rule.`,
    sections: [
      {
        title: 'JavaScript does one thing at a time',
        body: `JavaScript has one worker. It runs your lines from top to bottom, and it never stops in the middle to do something else.

So what happens when something takes a while, such as a request to a server? If the worker stood still, the whole page would freeze. No clicks, no scrolling. Instead, the worker says: "Call me when it is ready", and goes on with the next line.

A **promise** is the ticket for that call. It is an object that says: the result is not here yet, and it will come. In C#, this is a \`Task\`.`,
      },
      {
        title: 'What `await` really does',
        body: `\`await\` sits in front of a promise and means: pause **this function** here until the result arrives.

Read the bold words again. It pauses this function, not the program. When the worker meets an \`await\`, it leaves the function and goes back to whoever called it. The caller continues at once with its next line.

That explains the example. \`load()\` starts and runs until \`await wait(100)\`. There it pauses, and the worker goes back to the line after \`load()\`. That line prints \`title\`, which nobody has changed yet. A tenth of a second later, the function wakes up and sets the title. Too late.

The repair is to wait for the function as well:

\`\`\`js
async function show() {
  await load();
  console.log(title);
}
show();
\`\`\`

Now \`show\` pauses until \`load\` has finished, and it prints \`My city\`.`,
      },
      {
        title: 'The recipe for the order',
        body: `When you want to know the order of printed lines, do this:

1. Run the ordinary lines from the top. When you meet a call to an \`async\` function, go inside. It starts **immediately**.
2. At its first \`await\`, stop. Write down "continues when ... is ready", and go back to the line after the call.
3. Keep going until there are no ordinary lines left.
4. Now wake up the paused functions, in the order in which their results are ready. Each one runs until its next \`await\` or its end.

The third step hides a rule that surprises people: a paused function never continues in the middle of your ordinary lines. Even when its result is ready at once, it has to wait until the worker is free.`,
      },
    ],
    example: {
      title: 'Number the lines before you run it',
      steps: [
        `Write the numbers 1 to 7 on paper. Put each printed line next to its number, using the recipe.

\`\`\`js
const wait = (milliseconds) => new Promise((done) => setTimeout(done, milliseconds));

async function save(name) {
  console.log("saving " + name);
  await wait(50);
  console.log("saved " + name);
}

async function run() {
  console.log("start");
  save("comment");
  console.log("next");
  await save("score");
  console.log("done");
}

run();
\`\`\``,
        '`run()` starts and prints `start`. Then it calls `save("comment")` **without** `await`. Go inside: it prints `saving comment`, meets its `await`, and pauses.',
        'Back in `run`, on the next line. It prints `next`. The comment is not saved yet, and nobody is waiting for it.',
        'Now `await save("score")`. Go inside: it prints `saving score` and pauses. `run` pauses too, because this time there is an `await` in front of the call.',
        'No ordinary lines are left. After 50 milliseconds the comment is ready, because it started first: `saved comment`. Right after it: `saved score`. That is what `run` was waiting for, so it continues and prints `done`.',
      ],
      result: `The order is \`start\`, \`saving comment\`, \`next\`, \`saving score\`, \`saved comment\`, \`saved score\`, \`done\`.

If you had \`saved comment\` before \`next\`, look at the call again: there is no \`await\` in front of it, so nobody waited. Now run it. Then add \`await\` in front of \`save("comment")\`, and predict the new order before you run it again.`,
    },
    agentMistake: `A missing \`await\`. The code reads well, there is no error, and it works whenever the result is not needed on the next line:

\`\`\`js
const essays = loadEssays();
console.log(essays.length);
\`\`\`

Here \`essays\` is a promise, not a list, so its \`length\` is \`undefined\`. When you review, put your finger on each call to an \`async\` function and ask: who waits for this one? Sometimes "nobody" is right. It should then be on purpose.`,
    verify: 'Make the slow part slower. Change 50 to 2000 and run it again. Code with a missing `await` that seemed to work now shows its real order.',
    misconception: { claim: '`await` stops the program until the result is there', correction: 'It pauses only the function it stands in. The rest of the program goes on: other functions run, buttons still work, and the line after the call runs too, unless the caller also waits.' },
    recap: [
      'An `async` function starts at once and runs until its first `await`.',
      'Then the worker goes back to the caller, which continues with its next line.',
      'Paused functions continue only when no ordinary lines are left, in the order in which their results arrive.',
      'For every call to an `async` function, ask who waits for it.',
    ],
    checks: [
      { kind: 'quick', question: 'What prints first?\n\n```js\nasync function hello() {\n  console.log("inside");\n}\nhello();\nconsole.log("outside");\n```', answer: '`inside`. An `async` function starts immediately. Without an `await` in it, it simply runs to the end before the next line.' },
      { kind: 'scenario', question: 'A button calls `save()` and then shows "Saved!" on the next line. Users sometimes see "Saved!" although saving failed. What is wrong, and what do you ask the agent to do?', answer: 'Nobody waits for `save()`, so the message appears as soon as saving has started. Ask for `await save()` before the message, inside an `async` function, and for a different message when it fails.' },
      { kind: 'transfer', question: 'You load two files one after the other: `const a = await load("a"); const b = await load("b");`. Each takes one second. How long does it take, and could it be faster?', answer: 'Two seconds, because the second request starts only after the first has arrived. If neither needs the other, start both first and wait afterward: `const first = load("a"); const second = load("b");`, then `await first` and `await second`. That takes about one second.' },
    ],
    sources: [
      { title: 'MDN: How to use promises', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Promises' },
      { title: 'MDN: async function', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function' },
    ],
  },
};
