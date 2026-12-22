import type { InterviewLessonSet } from '../../interview/lesson-types';

/** Weeks 6 and 8: reviewing React that an agent wrote, which free courses hardly teach. */
export const reviewLessons: InterviewLessonSet = {
  'rx-review-component': {
    minutes: 25,
    problem: `An agent writes a component with 80 lines. It runs. You click around for a minute, and everything seems fine. You accept it.

A week later, a teacher tells you that ticks jump to the wrong essay, but only sometimes. Another one says that a comment was lost, but they can't say how.

React bugs are like that. They hide until the list gets shorter, or until someone clicks twice, or until another essay is opened. So clicking around for a minute proves very little. The good news is that most of them come from the same few mistakes. If you know which questions to ask, you can see them in the code before anyone clicks.`,
    sections: [
      {
        title: 'Question 1: does anything get changed that should be replaced?',
        body: `React asks one thing about state: is this a new object, or the same one? You know this from day 5.

So look for lines that change a list or an object in place. For lists, these are the usual ones: \`push\`, \`pop\`, \`splice\`, \`sort\`, \`reverse\`. For objects, look for a dot on the left of an \`=\`.

\`\`\`tsx
comments.push(comment);
setComments(comments);
\`\`\`

The comment is in the list, but React gets the same list as before and does nothing. The version that works:

\`\`\`tsx
setComments([...comments, comment]);
\`\`\`

One of these methods on a list that was just made is harmless. \`[...essays].sort()\` is fine, because the three dots made a new list first. So always ask: **whose list is this?** If it came from props or from state, it must not change.`,
      },
      {
        title: 'Questions 2 and 3: what is stored, and is it the latest value?',
        body: `**Question 2: is anything stored that could be worked out?** Go through every \`useState\` and ask where its value comes from.

\`\`\`tsx
const [name, setName] = useState(essay.student);
const [count, setCount] = useState(essays.length);
\`\`\`

Both copy something that already exists. \`useState\` looks at the value in its brackets only once, on the first render. When the parent passes another essay, \`name\` stays the same. The repair is shorter than the bug: use \`essay.student\` and \`essays.length\` directly.

The exception is a real starting value, such as a draft that the user then edits. It should then be on purpose.

**Question 3: does an update depend on the last value?** State is a snapshot. Inside one click, \`score\` keeps the value it had when the page was drawn.

\`\`\`tsx
setScore(score + 5);
setScore(score + 5);
\`\`\`

Together, these two lines add 5. When the new value depends on the old one, ask React for the last one: \`setScore((last) => last + 5)\`.`,
      },
      {
        title: 'Questions 4 and 5: identity, and the unusual cases',
        body: `**Question 4: does every item have a key that belongs to it?** \`key={index}\` belongs to the position. When an item leaves or a new one arrives at the top, React matches the wrong ones. Ticks, half-written text and the cursor end up in another row.

If the list never changes its order and the rows hold nothing, the position does no harm. An id is still better, because you don't have to think about it.

**Question 5: what happens in the unusual cases?** Four are enough for most components:

- **Empty.** No essays, no comments.
- **Zero.** \`{count && <b>{count}</b>}\` shows a lonely 0.
- **Only spaces.** Someone types three spaces and presses Send.
- **Twice.** Someone clicks the button two times, quickly.

And for every form: is there an \`event.preventDefault()\`? Does each field have a label?

Those are the five questions. Write them on a card: **changed, stored, latest, key, unusual**.`,
      },
    ],
    example: {
      title: 'Review this component before you read the result',
      steps: [
        `The request was: "Show the reading list for a class. A teacher can add a book. Show how many books there are."

\`\`\`tsx
import { useState } from "react";

type Book = { id: number; title: string };

export default function ReadingList({ books }: { books: Book[] }) {
  const [list, setList] = useState(books);
  const [count, setCount] = useState(books.length);
  const [title, setTitle] = useState("");

  function add() {
    list.push({ id: Date.now(), title: title });
    setList(list);
    setCount(count + 1);
    setTitle("");
  }

  return (
    <section>
      <h2>{count} books</h2>
      <ul>
        {list.map((book) => (
          <li key={book.id}>{book.title}</li>
        ))}
      </ul>
      <label>
        Title <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button type="button" onClick={add}>Add</button>
    </section>
  );
}
\`\`\``,
        '**Changed.** `list.push(...)` changes the list in state. It is worse than that: `list` started as `books`, so this also changes the parent\'s list. Strangely, the new book does appear, because `setCount` draws the page again. That is luck. Remove the counter, and the bug becomes visible.',
        '**Stored.** `count` is always the length of the list, so it must not be stored. `list` is harder. Is it a starting value on purpose, or a copy? The request doesn\'t say who owns the list. That is a question for whoever asked, not a guess for you.',
        '**Latest.** `setCount(count + 1)` depends on the old value. It disappears together with `count`.',
        '**Key.** `book.id` is right. **Unusual.** An empty title is added as an empty row, and so is one with only spaces. With no books, the page shows "0 books" and an empty list, which is acceptable. With one, it says "1 books".',
      ],
      result: `Worst first:

1. \`push\` changes the state and the parent's list. Ask for \`setList([...list, newBook])\`.
2. \`count\` can be worked out. Ask for \`list.length\`.
3. Empty titles are accepted. Ask for a \`trim()\` and a check.
4. A question: who owns the list? If the parent does, this component should call a function from its props instead of keeping its own copy.

The small ones, such as "1 books", you may mention once. Did you notice that the first bug cannot be seen by clicking? You can only find it by asking whose list it is.`,
    },
    agentMistake: `Two bugs that hide each other, as in the example. An agent sees that the page updates and stops looking. When something works, ask **which line** makes it work. If the answer is "a different one than it should be", you have found a bug that will wake up later.`,
    verify: 'Three quick checks for a list: remove the first item and see whether the others keep their ticks and texts. Open another essay and see whether anything old stays. Click the main button twice, quickly.',
    misconception: { claim: 'If the page shows the right thing, the state is right', correction: 'The page can be right by luck. A changed list shows up as soon as anything else causes a render. The bug is still there, and it becomes visible when someone removes that other thing.' },
    recap: [
      'Five questions: changed, stored, latest, key, unusual.',
      'Ask whose list it is before you accept `push` or `sort`.',
      'Everything that can be worked out should not be in state.',
      'When something works, ask which line makes it work.',
    ],
    checks: [
      { kind: 'quick', question: 'Is `const sorted = [...essays].sort(byTitle);` a problem?', answer: 'No. The three dots make a new list, and `sort` changes only that one. `essays.sort(byTitle)` would be a problem, because `essays` comes from the parent.' },
      { kind: 'scenario', question: 'A form for editing a comment starts with `const [text, setText] = useState(comment.text);`. An agent says you should remove this state, because it copies a prop. Is it right?', answer: 'No. This is a real starting value: the user edits a draft, and the draft is different from the saved comment. It only becomes a bug if the same form is reused for another comment. A `key` with the comment\'s id solves that.' },
      { kind: 'transfer', question: 'A component without any state or list shows a price and a discount. Which of the five questions still help you?', answer: 'The last one most of all: a price of 0, no discount, a discount larger than the price. Also the first, if the component changes the object it receives. The questions about stored and latest values have nothing to look at here, and it is fine to say so and move on.' },
    ],
    sources: [
      { title: 'react.dev: Choosing the state structure', url: 'https://react.dev/learn/choosing-the-state-structure' },
      { title: 'react.dev: Updating arrays in state', url: 'https://react.dev/learn/updating-arrays-in-state' },
      { title: 'react.dev: Preserving and resetting state', url: 'https://react.dev/learn/preserving-and-resetting-state' },
    ],
  },

  'rx-review-effect': {
    minutes: 19,
    problem: `You ask an agent to show the number of waiting essays. It writes this:

\`\`\`tsx
const [waiting, setWaiting] = useState(0);

useEffect(() => {
  setWaiting(essays.filter((essay) => essay.status === "waiting").length);
}, [essays]);
\`\`\`

It works. It is also three lines too many, and the page is drawn twice each time. One line does it:

\`\`\`tsx
const waiting = essays.filter((essay) => essay.status === "waiting").length;
\`\`\`

Agents love \`useEffect\`. It can solve almost anything, a little worse than the right tool. And when an effect really is needed, it is the easiest place in React to leave a bug that appears once in fifty times. So every effect in a change deserves four questions.`,
    sections: [
      {
        title: 'Question 1: what is outside React here?',
        body: `An effect has one job: to keep something **outside React** in step with your component. The network, a timer, the title of the browser tab, a listener on the window.

So put your finger on the effect and name the thing outside. If you can't, the effect should probably go. Two cases cover most of them:

- **It works something out** from props or state. Do it while rendering, as above.
- **It reacts to a click.** Then the code belongs in the click's handler. "When \`sent\` becomes true, show a message" is a detour: the handler already knows that something was sent.

The first question often ends the review. The best effect is the one that is gone.`,
      },
      {
        title: 'Questions 2 and 3: when does it run, and how does it stop?',
        body: `**Question 2: does the list name everything that the effect uses?** Read the body. Write down each prop, each state value and each function from the component. All of them belong in the list.

\`\`\`tsx
useEffect(() => {
  document.title = "Class " + classId;
}, []);
\`\`\`

\`classId\` is missing, so the tab keeps its first name forever. The linter finds this one for you. That is why nobody should switch off its warning. If adding the missing value causes a new problem, the effect itself is wrong, not the list.

**Question 3: how does it stop?** Everything that starts has to stop: a timer, a listener, a connection. The effect gives back a function that does it.

\`\`\`tsx
useEffect(() => {
  const timer = setInterval(save, 5000);
  return () => clearInterval(timer);
}, []);
\`\`\`

A simple test: imagine that the effect starts, stops, and starts again. Is anything there twice? While you develop, React does exactly this on purpose, to show you.`,
      },
      {
        title: 'Question 4: what if the reply comes late?',
        body: `This is the one that appears once in fifty times. A teacher opens class A, and right away class B. Two requests are on their way. Usually A answers first. Today A is slow, and answers last. The page says "class B" and shows the essays of class A.

The repair is a variable that belongs to one run of the effect:

\`\`\`tsx
useEffect(() => {
  let ignore = false;
  async function load() {
    const loaded = await loadEssays(classId);
    if (!ignore) {
      setEssays(loaded);
    }
  }
  load();
  return () => {
    ignore = true;
  };
}, [classId]);
\`\`\`

When the class changes, React cleans up the old run, and \`ignore\` becomes \`true\` for that run only. Its reply still arrives, but nobody uses it.

While you are there, look at the failure as well. Is there a message when it fails? Does the message disappear when the next request works?

In week 10, a library does all of this for you. You will know what you are paying it for.`,
      },
    ],
    example: {
      title: 'Review this effect before you read the result',
      steps: [
        `The request was: "Save the draft comment every five seconds, and show when it was last saved."

\`\`\`tsx
import { useEffect, useState } from "react";

type Props = { essayId: number; text: string; onSave: (essayId: number, text: string) => void };

export default function DraftSaver({ essayId, text, onSave }: Props) {
  const [saves, setSaves] = useState(0);
  const [label, setLabel] = useState("");

  useEffect(() => {
    setInterval(() => {
      onSave(essayId, text);
      setSaves((last) => last + 1);
    }, 5000);
  }, [essayId]);

  useEffect(() => {
    setLabel("Saved " + saves + " times");
  }, [saves]);

  return <p>{label}</p>;
}
\`\`\``,
        '**What is outside React?** For the first effect: a timer. That is a good reason. For the second: nothing. It works out a text from `saves`.',
        '**When does it run?** The first effect uses `essayId`, `text` and `onSave`. The list has only `essayId`. So the timer keeps the text from the moment the essay was opened.',
        '**How does it stop?** It doesn\'t. Open three essays, and three timers are running. The old ones still save the old texts.',
        '**What about a late reply?** Nothing here waits for a reply, so this question has nothing to find. Then compare with the request: it asks **when** the draft was saved, not how often.',
      ],
      result: `Worst first:

1. \`text\` and \`onSave\` are missing from the list. The app saves the first version of the comment again and again, and the teacher loses everything typed after it.
2. The timer never stops. Old timers write old texts over newer ones.
3. The second effect is not needed: \`<p>Saved {saves} times</p>\`.
4. The page shows a number of saves, and the request was for a time.

If you only add \`text\` to the list, the timer starts again at every key press, and with fast typing it never reaches five seconds. That is a design question, and a good one to raise: should it save five seconds after the last key press instead?`,
    },
    agentMistake: `Making the linter quiet instead of listening to it:

\`\`\`tsx
// eslint-disable-next-line react-hooks/exhaustive-deps
\`\`\`

This comment, or the same one with \`oxlint\`, means that someone saw the warning and hid it. Ask for the reason. It is almost always one of the first three questions.`,
    verify: 'Choose a slow network in the developer tools and switch quickly between two classes. Leave the page and come back three times, then count the requests or the timers. Both take one minute.',
    misconception: { claim: 'An effect runs when the values in its list change, so I choose the list to decide when it runs', correction: 'The list is not a choice. It describes what the code uses. If the effect runs too often, change the code: move something out of it, or put it in the handler where it belongs.' },
    recap: [
      'Four questions: what is outside React, does the list name everything, how does it stop, what if the reply is late.',
      'If nothing is outside React, the effect should go.',
      'Everything that starts has to stop.',
      'A hidden linter warning is a review note that someone else already wrote.',
    ],
    checks: [
      { kind: 'quick', question: 'An effect puts the first and the last name together into a `fullName` state. What do you suggest?', answer: 'Remove the state and the effect. Write `const fullName = first + " " + last;` while rendering. Nothing outside React is involved.' },
      { kind: 'scenario', question: 'A list of essays sometimes shows the wrong class, and nobody can repeat it. Which question do you ask first, and how do you prove it?', answer: 'The fourth: what if the reply comes late? Choose a slow network, switch between two classes quickly, and watch. If the wrong essays appear, look for a missing `ignore`. Afterward, repeat the same steps to prove the repair.' },
      { kind: 'transfer', question: 'An effect sends "essay opened" to a statistics service. While you develop, each opening is counted twice. Is the effect wrong?', answer: 'Not necessarily. React runs effects twice while you develop, to show missing cleanup. Sending a message has nothing to clean up, and in the finished app it is sent once. Ask whether a double message would do harm. If it would, the service has to handle that anyway, because users reload pages.' },
    ],
    sources: [
      { title: 'react.dev: You might not need an effect', url: 'https://react.dev/learn/you-might-not-need-an-effect' },
      { title: 'react.dev: Synchronizing with effects', url: 'https://react.dev/learn/synchronizing-with-effects' },
      { title: 'react.dev: Lifecycle of reactive effects', url: 'https://react.dev/learn/lifecycle-of-reactive-effects' },
    ],
  },
};
