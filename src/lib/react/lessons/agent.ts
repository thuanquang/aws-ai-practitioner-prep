import type { InterviewLessonSet } from '../../interview/lesson-types';

/** Weeks 3 to 5: planning, reading and explaining a change that an agent wrote. */
export const agentLessons: InterviewLessonSet = {
  'rx-plan-change': {
    minutes: 23,
    problem: `You type: "Add a form for handing in essays." Two minutes later, the agent is finished. There is a form. There is also a login box, a file upload, a progress bar, three new libraries, and a design you did not ask for. It all works.

Now try to answer one question about it: why is there a file upload? You can't, because you never decided that. The agent did.

In an interview, "the agent added it" is the end of the conversation. So this course has one rule: **you decide, the agent types**. The tool for that is a short plan, written by you, before any code exists.`,
    sections: [
      {
        title: 'Why the plan comes first',
        body: `An agent is very good at one thing: making something that looks finished. When your request has a hole in it, the agent fills the hole with a guess, and it does not tell you.

You could find those guesses afterward by reading 300 lines of code. Or you could find them before, by reading ten lines of plan. The second is much cheaper. A plan is also easier to argue with. It is hard to say "delete half of this" when it already works.

There is a second reason, and it is about you. When you write the plan first, you practice the part of the job that is hardest to hand over: deciding what should exist.`,
      },
      {
        title: 'Four parts, at most ten lines',
        body: `A plan for a small change answers four questions.

1. **Who needs what?** One sentence about a person, not about code. "A student hands in an essay and sees that it arrived."
2. **What will change?** The visible behavior, as a short list. What is on the page, what happens when it goes well, and what happens when it doesn't.
3. **What will not change?** This is the part people forget, and it is the one that stops the extra login box. "No login. No saving yet. No new libraries."
4. **How will I check it?** Steps you can do yourself. "Send it empty: the page complains. Fill it in with only the keyboard: it works."

You don't need code words. If you don't know what a part is called, describe what it does.

Keep it short on purpose. If ten lines are not enough, the change is too big, so cut it in two.`,
      },
      {
        title: 'Plan mode, and how to read the agent\'s plan',
        body: `Claude Code has a mode in which it can read your files but not change them. It is called **plan mode**. Press \`Shift+Tab\` until it says that plan mode is on, or start it with \`claude --permission-mode plan\`.

Give it your plan with the **Plan first** prompt from this page. It answers with a plan of its own, in more detail. Now read that one like a customer reading a contract:

- **What is in it that you did not ask for?** Ask why, or strike it out.
- **What did you ask for that is missing?** Often it is the unhappy case: empty, too long, no connection.
- **Is there a word you don't know?** Ask. "What is a fieldset, and why do we need one here?" is a good question.

Then you approve the plan, or you keep planning. Choose the option in which you approve each edit yourself. It is slower, and slower is what you want this month.`,
      },
    ],
    example: {
      title: 'A plan for an "About" page',
      steps: [
        'Start with the person, not the page: "A teacher who gets the link for the first time wants to know what this app does and whether to trust it."',
        'What will change: "A page called About. It has three short parts: what the app does, who made it, and what happens to the essays. The front page gets a link to it, and it has a link back."',
        'What will not change: "No contact form, no pictures, no new styles, nothing else on the front page."',
        'How I will check it: "Open the front page, go to About and back with only the keyboard. Read the three parts aloud. Make the window narrow and look again."',
        'Now read the agent\'s plan. Suppose it lists `about.html`, a change in `index.html`, and a "shared header component for future pages". The first two are yours. The third is a guess about the future. You answer: "Not now. Two pages can each have their own header."',
      ],
      result: `You approved two files and refused one idea, and you can say why: with two pages, a shared header costs more than it saves. That sentence is worth more in an interview than the page itself.

Now write your own. Tomorrow you build the page where a student hands in an essay. Save your plan as \`docs/hand-in-form.md\`, in at most ten lines. You learn the words for forms tomorrow, so describe it in plain English today.`,
    },
    agentMistake: `Doing more than the plan says, and mentioning it in a friendly way: "I also improved the layout and added dark mode." It feels like a gift. It is code you did not decide on, and now have to defend.

Your answer: "Please undo everything that is not in the plan." You can plan the good ideas for another day.`,
    verify: 'After the change, put your plan next to `git diff --stat`, which lists the changed files. Every file in the list must belong to a line in your plan.',
    misconception: { claim: 'I need to know how to build it before I can plan it', correction: 'You need to know what a person should be able to do, what must not happen, and how you will check. The agent can suggest how. Judging its suggestion is what you are learning here.' },
    recap: [
      'You decide, the agent types.',
      'A plan has four parts: who needs what, what changes, what does not change, how you will check it.',
      'Read the agent\'s plan for extras, for gaps and for words you don\'t know.',
      'If ten lines are not enough, make the change smaller.',
    ],
    checks: [
      { kind: 'quick', question: 'Which of the four parts protects you best from extra features, and why?', answer: 'What will not change. An agent fills silence with guesses, and this part leaves less silence.' },
      { kind: 'scenario', question: 'The agent\'s plan for your form includes "a library for checking the fields". Your plan says nothing about libraries. What do you do?', answer: 'Ask what the library does that the browser cannot do for three fields. If there is no good answer, refuse it, and add "No new libraries" to your plan. If there is a good answer, write the reason down, because someone will ask you about it.' },
      { kind: 'transfer', question: 'A colleague sends you a request: "Make the dashboard better." How do you use the four parts?', answer: 'Turn them into questions. Better for whom, and what can\'t they do today? What should they see afterward? What must stay as it is? How will we know that it worked? Often the first answer shows that the real problem is somewhere else.' },
    ],
    sources: [
      { title: 'Claude Code: Plan before editing', url: 'https://code.claude.com/docs/en/common-workflows' },
      { title: 'Claude Code: Best practices', url: 'https://code.claude.com/docs/en/best-practices' },
    ],
  },

  'rx-read-diff': {
    minutes: 20,
    problem: `You ask the agent to show a message when the essays can't be loaded. It answers "Done!" and shows you 60 changed lines in three files.

Most people do one of two things. They scroll through it, find that it looks professional, and accept it. Or they start at line 1, get lost at line 25, and accept it.

Reading code from top to bottom is the slowest way to find a problem, because the most important things are not in the lines. They are in what was asked, and in what is missing.`,
    sections: [
      {
        title: 'What a diff shows, and what it hides',
        body: `A **diff** is the difference between two versions. A line with \`-\` was removed, and a line with \`+\` was added. A changed line appears twice, once with each sign.

\`\`\`diff
-  const essays = await response.json();
-  show(essays);
+  if (!response.ok) {
+    message.textContent = "Could not load the essays.";
+    return;
+  }
+  show(await response.json());
\`\`\`

A diff hides everything that did not change. If the agent forgot to update a second place, there is no red or green line to tell you. You have to think of it yourself.

So don't only ask "is this right?" Also ask "what should be here, and isn't?"`,
      },
      {
        title: 'Read in this order',
        body: `1. **The request.** Read your own plan again. Say in one sentence what should be different for the user. Do this before you look at any code.
2. **The list of files.** Run \`git diff --stat\`. Is there a file you can't explain? A file that is missing?
3. **The tests**, once you have some. They say what the agent thinks "working" means.
4. **The code.** Start with the part where the decision is made, not at the top of the first file. Follow one normal case through it, and then one that goes wrong.
5. **What is missing.** Empty list. No connection. A second click. The other page that shows the same thing.

The first and the last step need no knowledge of code at all. They also find the most expensive mistakes.`,
      },
      {
        title: 'Write notes that someone can use',
        body: `A review note has three parts: **where**, **what happens**, and **what you suggest**.

Weak: "Error handling?"

Useful: "\`main.js\`, line 14: when the server is off, \`fetch\` throws an error and this line never runs, so the page stays empty. Suggest \`try\` and \`catch\` around the request."

The second one can be checked. It says which situation, and what the user sees. If you aren't sure, write it as a question: "What does the user see if the server is off?" That is a fair note too, and often the best one.

Not every note is equally important. Mark the ones that must be repaired. The rest are suggestions, and you may leave them.`,
      },
    ],
    example: {
      title: 'Review this change before you read the result',
      steps: [
        'The request was: "When the essays can\'t be loaded, show a message instead of an empty page." In one sentence: the user must always see either essays or a message.',
        `The list of files: \`main.js\` and \`style.css\`. The style file has one new rule, for the message. Both make sense. Now the code:

\`\`\`diff
 async function start() {
+  message.textContent = "Loading...";
   const response = await fetch("essays.json");
+  if (!response.ok) {
+    message.textContent = "Could not load the essays.";
+    return;
+  }
   const essays = await response.json();
   show(essays);
+  message.textContent = "";
 }
\`\`\``,
        'Follow the normal case: "Loading..." appears, the reply is fine, the essays are shown, and the message is removed. Good.',
        'Follow a case that goes wrong: the file does not exist. The status is 404, `response.ok` is `false`, and the message appears. Good.',
        'Now the last step: what is missing? Think of the two ways a request can fail, from this morning\'s reading. Write your notes before you go on.',
      ],
      result: `The missing case is no reply at all. When the server is off, \`fetch\` throws an error, and none of the lines after it run. The page says "Loading..." forever, which is worse than an empty page.

A good note: "\`main.js\`, \`start\`: if there is no connection, \`fetch\` throws and the page stays on 'Loading...'. Please put the request in \`try\`, and show the same message in \`catch\`."

A second, smaller note: an empty file shows neither essays nor a message. The request says "always one of the two", so it is worth asking.`,
    },
    agentMistake: `Repairing the case you mentioned, and only that one. You wrote "can't be loaded", the agent thought of a 404, and the other way to fail is still there. It isn't lying when it says "Done!". It answered the narrow version of your request.`,
    verify: 'Make the bad case happen. Rename the file, then stop the server, and look at the page both times. A review note that you have seen with your own eyes is never a false alarm.',
    misconception: { claim: 'A good review finds many problems', correction: 'A good review finds the ones that matter. Ten notes about names and spaces hide the one about the page that never stops loading. If you find nothing important, say so and accept the change.' },
    recap: [
      'Read in this order: request, files, tests, code, what is missing.',
      'A diff never shows what the agent forgot.',
      'A useful note says where, what happens to a user, and what you suggest.',
    ],
    checks: [
      { kind: 'quick', question: 'Why do you read the request again before you look at the code?', answer: 'Because code can be correct and still do the wrong thing. If you start with the code, you judge whether it is tidy. If you start with the request, you judge whether it is what was needed.' },
      { kind: 'scenario', question: 'You asked for a small text change. `git diff --stat` lists eight files. What do you do first?', answer: 'Don\'t read the code yet. Ask why each file changed, or ask the agent to undo everything that is not needed for the text. Large extra changes are where surprises hide.' },
      { kind: 'transfer', question: 'A teammate, not an agent, sends you a change with a clear mistake in it. What stays the same in your note, and what do you change?', answer: 'The content stays the same: where, what happens, what you suggest. The tone matters more. Ask before you judge, because the teammate may know something you don\'t: "What happens here if the list is empty?"' },
    ],
    sources: [
      { title: 'Google: Navigating a change in review', url: 'https://google.github.io/eng-practices/review/reviewer/navigate.html' },
      { title: 'Google: How to write code review comments', url: 'https://google.github.io/eng-practices/review/reviewer/comments.html' },
    ],
  },

  'rx-review-ts': {
    minutes: 20,
    problem: `You ask an agent to repair a type error. It answers: "Fixed! There are no more type errors." You look at the change:

\`\`\`diff
-  const essay: Essay = data;
+  const essay = data as Essay;
\`\`\`

The error is gone. But nothing was repaired. The agent told TypeScript to stop asking.

TypeScript can only help you while it is allowed to check. There are three small words and signs that switch the check off. Agents reach for them whenever an error is in the way, so you need to recognize them at once.`,
    sections: [
      {
        title: 'Three ways to switch the check off',
        body: `**\`any\`** says: this value can be anything, and please don't check what I do with it. Everything you take out of it is \`any\` too, so it spreads.

\`\`\`ts
const data: any = JSON.parse(text);
data.titel.toUpperCase();
\`\`\`

There is a spelling mistake in there, \`titel\`. TypeScript says nothing.

**\`as\`** says: treat this value as that type, I know better. TypeScript believes you and checks nothing.

\`\`\`ts
const status = text as Status;
\`\`\`

If \`text\` is "aproved", then \`status\` is now a \`Status\` with an impossible value.

**\`!\`** after a value says: this is never missing, trust me.

\`\`\`ts
const points = essay.score!.toFixed(0);
\`\`\`

If there is no score, this line crashes. The type said so, and the \`!\` told it to be quiet.

The three have one thing in common: they change what TypeScript believes. They change nothing about what is really there. Types are removed before the program runs, so none of them can check anything while it is running.`,
      },
      {
        title: 'What to write instead',
        body: `Replace a claim with a check. A check runs in the real program, and TypeScript learns from it. That is the narrowing you read about today.

| Instead of | Write |
|---|---|
| \`any\` | the real type, or \`unknown\` when you really don't know |
| \`text as Status\` | \`if (text === "waiting" \\|\\| ...)\`, and an error for everything else |
| \`essay.score!\` | \`if (essay.score === undefined) { ... }\` first |

**\`unknown\`** is the honest version of \`any\`. It also accepts every value, but you can't use the value until you have checked what it is.

\`\`\`ts
const data: unknown = JSON.parse(text);
if (!Array.isArray(data)) {
  throw new Error("Expected a list");
}
\`\`\``,
      },
      {
        title: 'When it is acceptable',
        body: `These three aren't forbidden. Sometimes you know something TypeScript can't know. Ask one question: **what proves it?**

\`\`\`ts
const form = document.querySelector("#hand-in")!;
\`\`\`

The page is yours, and the form is in it. The proof is one file away. Many teams accept this one. If the form disappeared, you would see it at once.

\`\`\`ts
const essays = (await response.json()) as Essay[];
\`\`\`

Here the proof is weaker: a file on a server, which someone else can change. In a small app with your own file it may be fine. In front of a real server it is a risk, and you should be able to say so.

So the rule is not "never". It is: no claim without a reason you can say aloud.`,
      },
    ],
    example: {
      title: 'Review this before you read the result',
      steps: [
        `The request was: "Show the average score of the essays from the server." The agent says there are no type errors, and that is true.

\`\`\`ts
type Essay = { title: string; score?: number };

async function averageScore(url: string): Promise<number> {
  const response = await fetch(url);
  const essays = (await response.json()) as Essay[];
  let total = 0;
  for (const essay of essays) {
    total = total + essay.score!;
  }
  return total / essays.length;
}
\`\`\``,
        'First, find the switches. There are two: `as Essay[]` and `essay.score!`.',
        'Ask of each one: what proves it? The type itself says that `score` may be missing, so the `!` contradicts it. For `as Essay[]`, nothing in this function looks at the reply.',
        'Then follow a bad case. One essay has no score yet. In JavaScript, a number plus `undefined` is `NaN`, so `total` is `NaN` from there on.',
        'Write your notes. Include anything you know about requests from yesterday\'s and today\'s work.',
      ],
      result: `Three notes, worst first.

1. \`essay.score!\`: one essay without a score turns the whole average into \`NaN\`. Leave those essays out, and count only the ones you added.
2. The reply is never checked. A 404 page is not JSON, and another shape goes straight through \`as\`. Check \`response.ok\`, then \`Array.isArray\`.
3. An empty list divides 0 by 0, which is \`NaN\` as well. That one has nothing to do with types, and TypeScript can never find it.

Notice the third. "No type errors" does not mean "no bugs". It means that one kind of mistake is gone.`,
    },
    agentMistake: `Making the error disappear instead of the problem. After any answer such as "I fixed the type error", search the change for \`any\`, \` as \` and \`!\`. Another trick to look for is a comment that starts with \`// @ts-ignore\`, which switches the check off for the next line.`,
    verify: 'Remove the word or sign and run `npx tsc --noEmit`. The error that comes back is the question the agent skipped.',
    misconception: { claim: '`as Essay` converts the value, like a cast in C#', correction: 'A cast in C# checks the value while the program runs, and throws an error if it is wrong. `as` does nothing at all while the program runs. It is a note for TypeScript, and it is removed.' },
    recap: [
      '`any` switches off every check, `as` claims a type, and `!` claims that a value is there.',
      'None of them looks at the real value.',
      'Replace a claim with a check. If you keep it, say what proves it.',
    ],
    checks: [
      { kind: 'quick', question: 'What is the difference between `any` and `unknown`?', answer: 'Both accept every value. With `any` you can then do whatever you like, unchecked. With `unknown` you must check what it is before you can use it.' },
      { kind: 'scenario', question: 'The agent writes `const field = document.querySelector("#title") as HTMLInputElement;`. Is that a problem?', answer: 'A small one. What proves it is your own page: there is an input with that id. It fails only if someone changes the page. Many teams accept it. You should be able to say why it is safe here, and that the same line would not be safe for data from a server.' },
      { kind: 'transfer', question: 'A teammate suggests a rule: "`any` is forbidden in this project." What do you gain, and what might people do instead?', answer: 'You gain real checks in most places. But under pressure, people switch to `as`, which is harder to see. A better rule asks for a reason next to every claim, and reviews look for all three.' },
    ],
    sources: [
      { title: 'TypeScript Handbook: Everyday types', url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html' },
      { title: 'TypeScript Handbook: Narrowing', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' },
    ],
  },

  'rx-explain-change': {
    minutes: 20,
    problem: `An interviewer points at your screen: "Tell me about this list."

You say: "So here we have a component, it takes the essays as props, and then it maps over them, and each one has a key, and it returns a list item, and..."

Everything you said is true. The interviewer could have read it from the code, though. What they wanted to know is whether you understand **why** it looks like this, and whether you noticed what could go wrong.

You taught English for years, so you already know how to explain. This lesson gives you a frame for explaining code, so that you don't have to invent one under pressure.`,
    sections: [
      {
        title: 'Four parts, in this order',
        body: `**1. The problem.** One or two sentences about a person. "A teacher gets thirty essays and needs to see at once which ones are still waiting."

**2. The choice.** What you decided, and what you turned down. "I show the essays as cards, and each one gets its id as the key. I could have used its position in the list, but then a tick jumps to another essay when the list changes."

**3. The proof.** How you know that it works. "I ticked the second essay, removed the first, and the tick stayed where it belongs. There is a test for that."

**4. The limit.** What it doesn't do, or what you would do next. "With a thousand essays this would get slow. For a class of thirty it is fine."

Most people only do the second part, and describe the code instead of the choice. The other three are where you sound like an engineer.`,
      },
      {
        title: 'Turn a description into a choice',
        body: `Here is a trick. Whenever you hear yourself say what the code does, add "because" or "instead of".

| Description | Choice |
|---|---|
| "The key is the essay's id." | "The key is the id, because positions change when an essay leaves the list." |
| "There is a check for an empty list." | "There is a check for an empty list, because a new teacher starts with none, and an empty page looks broken." |
| "I use a type for the status." | "The status is one of three words instead of any text, so a spelling mistake can't get in." |

If you can't finish the sentence, you have found something useful: a line you accepted without understanding it. Go back to it, and ask the agent why it is there.`,
      },
      {
        title: 'When you don\'t know',
        body: `Someone will ask you something you can't answer. This isn't a disaster. How you handle it is part of what they are testing.

Say what you know, say where your knowledge ends, and say how you would find out:

"I know the page is drawn again when the list changes. I'm not sure whether React draws every card or only the new one. I would put a \`console.log\` in the card and look."

That is a strong answer. Guessing with confidence is a weak one, because the next question will show it.

And say it plainly when an agent wrote the code: "An agent wrote the first version. I changed the key, because the first version used the position." Now you have shown exactly the skill this course is about.`,
      },
    ],
    example: {
      title: 'Explain the status badge in two minutes',
      steps: [
        'The problem: "A teacher looks at a list of essays and has to know which ones still need work. Before this change, every card looked the same, so they had to open each one."',
        'The choice: "I added a small badge with the status in words. I thought about using only colors. But some people can\'t tell red from green, and a color alone doesn\'t explain itself. The three possible words are in one place, so a new status can\'t be forgotten."',
        'The proof: "I made one essay for each status and looked at all three. I also tried a score of 0, because an earlier version hid it. Now it shows."',
        'The limit: "The words are in English. If the school wants Vietnamese, I would move them to one file first. I would not build that before somebody asks."',
        'Now say it aloud in your own words, without reading. Time it. Two minutes is about 250 words.',
      ],
      result: `Listen to what is not there: no file names, no list of props, no "and then". Someone who has never seen the code knows what changed, why it was done this way, and how far to trust it.

The first time, you will probably need four minutes. That is normal. Cut the description first, and never the proof.`,
    },
    agentMistake: `Agents write summaries that list everything: "Added a StatusBadge component, updated EssayCard, improved the styling." That is a list of files with nice verbs. Don't read it out as your own explanation. Ask yourself the four questions, and write your own text.`,
    verify: 'Play your recording to someone who doesn\'t program, or listen to it yourself tomorrow. Can they say what the problem was and why you solved it this way? If they can only repeat names of components, do it again.',
    misconception: { claim: 'A good explanation is complete', correction: 'A good explanation leaves things out. You choose what matters, and the listener asks for the rest. Two clear minutes and three good answers are better than ten complete minutes.' },
    recap: [
      'Problem, choice, proof, limit.',
      'Add "because" or "instead of" to every description.',
      'When you don\'t know, say what you know, where it ends, and how you would find out.',
    ],
    checks: [
      { kind: 'quick', question: 'Which of the four parts is this? "I ticked an essay, removed the one above it, and the tick stayed."', answer: 'The proof. It says how you know that it works, with something you really did.' },
      { kind: 'scenario', question: 'An interviewer asks: "Did you write this yourself?" An agent wrote most of it. What do you say?', answer: 'The truth, with your part in it. For example: "An agent wrote most of the lines. I wrote the plan, I reviewed the change, and I had this part done again, because the first version changed the original list." Then offer to explain any line they choose.' },
      { kind: 'transfer', question: 'How would you use the four parts for a bug you repaired?', answer: 'The problem: what a user saw. The choice: what caused it, and why you repaired it there and not somewhere else. The proof: a test that failed before and passes now. The limit: where the same mistake could still be hiding.' },
    ],
    sources: [{ title: 'Google: Writing good change descriptions', url: 'https://google.github.io/eng-practices/review/developer/cl-descriptions.html' }],
  },
};
