# React track, agent-first: design

Date: 2026-12-22. Status: **approved on 2026-12-22 ("approve and build")**, with the Essay review desk as the app.

## Why and for whom

The learner is a Vietnamese native speaker with IELTS 7.5 English and a software engineering degree. They are also doing the French track for two hours a day. The goal is a job on a French-speaking engineering track. React is the proof that they can engineer.

A coding agent will write most of the code. The learner's job is to plan a change, read the code, predict what it does, find the mistakes, test it and explain it. A small core is still written by hand, because many live coding rounds ban AI.

## Decisions

| Topic | Decision |
|---|---|
| Order | React and TypeScript first (weeks 1 to 12), then a C# API for the same app (weeks 13 to 18) |
| Time | Days 1 to 14 at 60 minutes, then 90. 168 study days, 245 hours |
| French | Keeps its two hours and comes first. On a bad day: French plus the 20 minutes by hand, skip the rest |
| Finish line | Checkpoints with evidence. No deadline |
| By hand | 20 minutes every study day, no AI, 12 short exercises that come back until they are easy |
| App | Essay review desk |
| Content | Hub first: react.dev, MDN and the TypeScript handbook. In-app lessons only where free resources are weak |
| LinkedIn Learning | Ten complete courses and parts of three more: 17 hours of video, about 7% of the time. It is a resource, not a requirement: no outside program sets hours, courses or a deadline |
| Certificates | Not a goal. LinkedIn has no React Professional Certificate, and the learner does not want others |
| AI | Claude Code for building, Gemini for spoken practice, both through prompts to copy. No OpenAI use |
| Build | New `/react` track. AWS, interview and French code untouched except the track selector |
| Plan depth | Weeks 1 to 8 day by day. Weeks 9 to 24 week by week, refined into days later |

## What the level check changed

Ten questions, no AI. Reading a formula, a CSS rule and a loop that runs too far went well. Four gaps shape the plan:

1. **Changing a list or making a new one** (questions 2 and 7). React state depends on this idea, so it gets day 5, an in-app lesson and exercise 3.
2. **Writing a function from memory** (question 3). The logic was right and the syntax was gone. This is what the daily 20 minutes is for.
3. **HTML** (question 4). The page used tags that do not exist, so HTML and forms get their own days.
4. **What runs first** (question 9). Code that waits runs after the current code, which matters for every data request.

Question 10 did not tell us about the terminal, Git and browser tools. The learner has since confirmed using all three on their own, so the plan counts them as known. Week 3 drops the browser tools basics, the app gets its repository on day 15, and week 4 gives the Git time to reading diffs and TypeScript.

**The consequence:** the first proposal put C# in week 9. Starting JavaScript from zero, eight weeks covers JavaScript, TypeScript and core React, but not testing or a finished app. Most React ads we read ask for testing. So React now runs to week 12 and C# starts in week 13.

## What the job ads say (checked 2026-12-22)

- No current ad asked for French and React together. ITviec had no result for "french", and VietnamWorks had none for French-speaking developers in Ho Chi Minh City.
- The French-speaking ads found at Capgemini Vietnam were for .NET (August 2026, expired) and COBOL (open). Both asked for experience.
- Of 21 React ads, 13 could be read in full. At least 8 wanted TypeScript, 7 testing, 5 AI coding tools and 4 dashboards. Only 2 were open to people with no experience.

React first is therefore a bet on general engineering proof, not on a known French and React job. The C# part is the hedge. **Decision point at the end of week 12:** if Chi says these teams use Java, weeks 13 to 18 teach Spring Boot instead. The app and the checkpoints stay the same.

## The app

**Essay review desk.** Students hand in essays. A draft assessment appears, taken from prepared samples, so no AI bill. A teacher corrects it, then approves it or sends it back. It grows roles, a change history and a dashboard of common mistakes. It is the learner's own field, so they can defend every rule in it, and it is close to a bank ad we read (review AI assessments, approve them, keep an audit trail).

The app lives in the learner's own GitHub repository, not in this site. Data comes from a JSON file first, then from the C# API.

Rejected: an insurance claims desk and shop stock. Both match ads, but the learner would have to invent the business rules.

## A study day

| Part | Trial (60) | Later (90) |
|---|---|---|
| By hand, no AI | 20 | 20 |
| Learn: one page or one set of videos, with its practice | 30 | 35 |
| Agent work: plan, predict, review, test or explain | 10 | 35 |

Every study day leaves something behind: a prediction, a review note, a test, a hand-written exercise or a spoken explanation. Every task says what to do, what to skip and when it is done.

After every seven study days comes a **catch-up day** of about 40 minutes: exercises that are due, bugs missed before, and leftovers. Every fourth one is a two-minute recording that explains the app. Tết (4 to 10 February 2027) is off.

**Start date.** Start the day after a French catch-up day, so both courses rest together. If French began on 4 December, that means 28 December or 5 January. A learner exactly on plan finishes on 13 or 21 July 2027.

**Is it realistic?** Three and a half hours a day on top of work is heavy. The trial tests that too: see checkpoint 1.

## Curriculum

| Weeks | Topic | App | LinkedIn Learning |
|---|---|---|---|
| 1 to 2 (trial) | JavaScript from zero: values, lists, conditions, loops, functions, waiting code | Small functions about essay scores | Learning the JavaScript Language |
| 3 | HTML, forms, CSS boxes and Flexbox, page events | The repository, and one plain page: hand in an essay | HTML Essential Training ch. 7, CSS Essential Training ch. 4 and 5, rest of the JavaScript course |
| 4 | Requests and JSON, reading diffs, TypeScript | Sample essays load from a file, and the code gets types | TypeScript for JavaScript Developers, three videos of Git Essential Training |
| 5 | React: components, props, lists, conditions | Essay list | React Practice for Beginners, Rendering Data in React |
| 6 | State, events, updating objects and lists | Choose an essay, write a comment | The state and form parts of the two week 5 courses |
| 7 | Where state lives, reducers, typed React | Correct, approve, send back | React Essential Training |
| 8 | Effects, loading data, late replies. **Checkpoint 2** | Essays load from a file, with loading and error states | End of React Essential Training |
| 9 to 12 | Testing, routing, server data, accessibility, code review, deployment. **Checkpoint 3** | Version 1 online: roles, dashboard | Testing in React with Vitest, Conducting Code Reviews, Claude Code 101 by Anthropic |
| 13 to 18 | C# refresh, web API, database, sign-in, API tests. **Checkpoint 4** | Real API and change history | Building Web APIs with ASP.NET Core 8 |
| 19 to 20 | Browser tests, automatic checks, security, deployment | Version 2 online | Testing in React: Beyond Unit Tests |
| 21 to 24 | Portfolio, live coding, mock interviews. **Checkpoint 5** | Polish and README | (none) |

### The trial, day by day

"JS" is *Learning the JavaScript Language*. The number is minutes of video. The rest of the 30 is practice.

| Day | Learn (30) | Agent work (10) | By hand (20) |
|---|---|---|---|
| 1 | Run a first file. JS introduction and chapter 1 (19) | Predict three printed lines | Today's examples from memory |
| 2 | JS 2: variables, strings (14) | In-app lesson: read code you did not write | Same |
| 3 | JS 2 and 4: numbers, true and false, `const` and `let`, comparing (16) | Predict five lines | Same |
| 4 | JS 6: basic functions, arguments (16) | Explain one function aloud | Today's function from memory |
| 5 | JS 3: objects, references (16). In-app lesson: change it or make a new one | Predict two names for one list | Same |
| 6 | JS 3 and 6: arrays, arrow functions (16). MDN Arrays: `map` and `filter` | Predict what `map` leaves alone | Same |
| 7 | JS 6: objects passed to functions (7). Review of days 1 to 6 | Review round 1: three planted bugs | Two old functions |
| 8 | JS 4: arithmetic, and, or, not (16) | Predict which side wins | Today's function |
| 9 | JS 4: `if` and one-line conditions (18) | Explain one condition aloud | Today's function |
| 10 | JS 5: loops (17) | Find the loop that runs too far | Exercise 1 starts |
| 11 | JS 6: scope, functions passed to functions (17) | Review note on an agent's function | Exercise 2 starts |
| 12 | JS 6 and 4: spread, checking types, layout (14) | Predict copied and shared objects | Exercise 3 starts |
| 13 | JS 7: promises, `async` and `await` (6). In-app lesson: what runs first | Put six printed lines in order | Due exercises |
| 14 | **Checkpoint 1** | | |

The last 53 minutes of the course (`switch`, `while`, sets and maps, text patterns, tooling) are spread over weeks 3 and 4.

On day 5 the two names point to one object, not a list, because lists arrive on day 6.

### The 12 exercises by hand

| # | Exercise | Starts | Target |
|---|---|---|---|
| 1 | Average of the passing scores, including an empty list | Day 10 | 8 min |
| 2 | Find one item and stop safely | Day 11 | 6 min |
| 3 | Change one item and leave the original alone | Day 12 | 6 min |
| 4 | Count essays by band | Week 3 | 8 min |
| 5 | A labelled form in plain HTML | Week 3 | 8 min |
| 6 | Request data and handle a failure | Week 4 | 10 min |
| 7 | Give types to a messy record | Week 4 | 8 min |
| 8 | A React list with keys and an empty state | Week 5 | 8 min |
| 9 | A React form with one validation rule | Week 6 | 12 min |
| 10 | Filter and sort without extra state | Week 7 | 12 min |
| 11 | Load data in React: loading, error, late reply | Week 8 | 15 min |
| 12 | Test a component the way a user sees it | Week 9 | 12 min |

Each has a short spec, a hidden solution and, once the learner knows how to run tests, a test file to copy. A clean solve comes back after 3, 7 and 21 study days. A solve that needed help comes back the next day. An exercise is **easy** after three clean solves on different days within the target time.

### Review rounds

One a week in weeks 1 to 8, and one in each of the first two checkpoints. The page shows a change written by an agent with known bugs planted in it. The learner writes down what is wrong, opens the answer key, ticks what they found and counts false alarms. Missed bug types return on catch-up days. The answer key is fixed, but the learner marks their own answers.

### In-app lessons for weeks 1 to 8

1. Read code you did not write (day 2)
2. Change it or make a new one (day 5)
3. What runs first (day 13)
4. Plan a change with an agent (week 3)
5. Read a diff (day 23)
6. Review TypeScript an agent wrote: `any`, `as` and `!` (week 4)
7. Explain a change in two minutes (week 5)
8. Review a React component: keys, changed state, copied state (week 6)
9. Review an effect (week 8)

They use the existing lesson format, including "Spot it in an agent's diff" and "Verify it". C# comparisons appear where they help. Later lessons (tests that prove nothing, security, C# reviews) are written when those weeks become days.

## Checkpoints

| When | Evidence | What it decides |
|---|---|---|
| 1. Day 14 | Exercise 1 from memory in 15 minutes. At least 6 of 8 predictions right. At least 2 of 3 planted bugs. One function explained aloud | All four: move to 90 minutes. Three: repeat the weak day, then move on. Fewer: one more week at 60 |
| 2. Day 56 | Rebuild a filterable list from an empty file in 45 minutes, no AI, tests pass. At least 3 of 5 planted bugs with at most 2 false alarms. One change explained in three minutes | Ready to build with less support |
| 3. Week 12 | Version 1 online with tests. A 60-minute coding round without AI. At least 4 of 6 planted bugs | **Start applying** for internships and junior React jobs |
| 4. Week 18 | One feature from database to screen, with every decision defended. Planted bugs in C# and TypeScript | Apply for full-stack and .NET roles |
| 5. Week 24 | Two mock interviews: live coding and defending the app. The introduction and project summary in French, if the French A2 checkpoint is passed | Keep applying, fix the weakest part |

Checkpoint 1 also asks about the workload. If four or more trial days were missed or ran long, the course stays at 60 minutes and the finish moves. French does not shrink.

## Resources

### LinkedIn Learning

Syllabus and length were read on each course's page on 2026-12-22. "All" means watch every video, so the course counts as completed in the learning history.

| Course | Length | Released | Use |
|---|---|---|---|
| [Learning the JavaScript Language](https://www.linkedin.com/learning/learning-the-javascript-language-22309208) | 4 h 7 | May 2023 | All |
| [HTML Essential Training](https://www.linkedin.com/learning/html-essential-training-22425519) | 4 h 12 | March 2025 | Chapter 7, 35 min |
| [CSS Essential Training](https://www.linkedin.com/learning/css-essential-training-26985268) | 5 h 10 | October 2025 | Chapters 4 and 5, 62 min |
| [Git Essential Training](https://www.linkedin.com/learning/git-essential-training-25677984) | 1 h 42 | May 2025 | Three videos, 12 min: pull requests, commit messages, merge conflicts. The learner knows the rest |
| [TypeScript for JavaScript Developers](https://www.linkedin.com/learning/typescript-for-javascript-developers) | 1 h 2 | August 2024 | All |
| [React Practice for Beginners](https://www.linkedin.com/learning/react-practice-for-beginners-build-and-modify-basic-components) | 35 min | May 2025 | All |
| [Rendering Data in React](https://www.linkedin.com/learning/rendering-data-in-react) | 31 min | May 2025 | All |
| [React Essential Training](https://www.linkedin.com/learning/react-essential-training) | 1 h 45 | October 2024 | All. Chapters 5 and 6 use Next.js: watch, do not build |
| [Testing in React with Vitest](https://www.linkedin.com/learning/testing-in-react-with-vitest) | 1 h 6 | September 2024 | All. Skip building the Redux chapter |
| [Conducting Code Reviews](https://www.linkedin.com/learning/programming-foundations-conducting-code-reviews) | 1 h 26 | September 2020 | All |
| [Claude Code 101 by Anthropic](https://www.linkedin.com/learning/claude-code-101-by-anthropic) | 1 h 7 | August 2026 | All |
| [Building Web APIs with ASP.NET Core 8](https://www.linkedin.com/learning/building-web-apis-with-asp-dot-net-core-8) | 2 h 37 | April 2024 | All, with notes on what changed |
| [Testing in React: Beyond Unit Tests](https://www.linkedin.com/learning/testing-in-react-beyond-unit-tests) | 1 h 17 | July 2025 | All |

Where a course and the official docs disagree, the docs win, and the task says so.

Not used: *React Foundations by Pearson* (12 h 52, March 2026) is recent, but over an hour of it is class components, which the Learn section of react.dev does not teach. The *Explore React.js Development* path (19 h 9) includes courses from 2021 and an AWS project.

**Optional.** The *JavaScript Foundations Professional Certificate by Mozilla* is on LinkedIn Learning. The plan already contains one of its two courses. Finishing it means *JavaScript Essential Training* (6 h 14) and an exam. It is off unless the learner asks for it.

### Free and official

- **react.dev, Learn.** Weeks 5 to 8 use four groups of pages, each about 9,000 to 13,000 words, with 16 to 22 exercises. The long tic-tac-toe tutorial is skipped.
- **MDN Learn web development** for lists, forms, boxes, Flexbox and requests. Pages run from 2,000 to 4,300 words, so tasks name sections, not pages.
- **TypeScript handbook:** Everyday Types and Narrowing, then the TypeScript page on react.dev.
- **Google engineering practices:** what to look for in a code review (1,900 words).
- **Vitest, Testing Library, Playwright** and **Microsoft Learn** (web API tutorial) later.

Every link is opened and measured again when its task is written. Minutes come from those measurements.

### Tools

React 19.3, TypeScript 7.1, Vite 8.4 and Vitest 5.1 are current. The course page carries a small starter, checked as a real project: install, type check, lint and tests. Component tests use Testing Library, because the ads and the LinkedIn course do. Vitest recommends running such tests in a real browser, which arrives with Playwright in week 19.

The C# part uses **.NET 10**, supported until November 2028. .NET 8 and 9 both lost support on 10 November 2026, and this computer has 9, so installing 10 is a week 13 task.

## The page (`/react`)

The same shape as `/french`: a header with the track selector, save status and theme, then sections with a sticky index.

1. **Today.** The next unfinished day with its tasks, minutes and links, plus the exercises that are due.
2. **Progress.** Study days, hours, pace and projected finish, exercises that are easy, bugs found.
3. **Plan.** Every day and week. Units can be ticked and marked "took longer" or "lost me".
4. **By hand.** The 12 exercises with history, timer target, hidden solution and test file.
5. **Review rounds.** The change, a box for notes, then the answer key.
6. **Lessons.**
7. **Checkpoints.** Evidence with a result and a note, and the decision it leads to.
8. **Prompts.** Copyable prompts for Claude Code and Gemini.
9. **Resources.** What is used, what is not, and why.

## Architecture

- `src/lib/react/`: `types`, `resources`, `syllabus` (what each task teaches and uses), `plan-trial`, `plan-core` (weeks 3 to 8), `plan-later`, `plan-catch-up`, `plan`, `progress`, `exercises`, `predictions`, `rounds`, `checkpoints`, `prompts`, `starter` and `lessons/`.
- `src/app/react/page.tsx` and `src/app/api/react/progress/route.ts`, with the same checks as the French route.
- `reactWorkspaceId` in `src/lib/workspace.ts`: its own row in the existing table. No migration.
- `src/components/ReactCourse.tsx` with children for exercises, review rounds and checkpoints.
- Reused as they are: `useSavedProgress`, `SaveIndicator`, `RichText`, `InterviewLessonView`, `FeedbackMarks` and the existing styles.
- The French pace function is tied to French constants and French must not change, so React gets its own small version. If `FeedbackMarks` pulls the French plan into the React page, React gets its own copy of that too.
- The track selector gains "React · Agent-first" in `CertificationStudio`, `InterviewPrep` and `FrenchCourse`.

**Saved progress:** `{ plan, startDate?, checked[], log[], exercises[{ id, exerciseId, date, day, minutes, clean }], reviews[{ id, roundId, date, found[], falseAlarms }], checkpoints[{ id, itemId, date, passed, note? }], feedback{} }`. `day` is the study day the learner was on, because exercises come back after a number of study days, not calendar days. Unknown ids are dropped on load.

**Plan version.** `plan` starts at 1. Every task records the version it was added in. When the plan changes, a finished day stays finished and its new tasks count as done.

## Errors

Loading and saving use the existing hook: drafts are kept, failed saves retry, and two open tabs are detected. The API refuses other origins, oversized bodies and invalid data. A dead link is a content fix.

## Testing

- **Unit:** days run from 1 to 56 without gaps and weeks from 9 to 24. Minutes match the budget. Every task has a scope, a skip and a done-when. Links are https. Nothing is used before it is taught, and checkpoints ask only for what was taught. Every study day has 20 minutes by hand and leaves something behind. Course text has no em dashes. Lessons follow the lesson contract.
- **Exercises, rounds and predictions:** every solution passes its own test file, and a wrong solution fails it. Every planted bug is proved: a check passes on the repaired code and fails on the planted code. Every printed prediction is run and compared. Plain JavaScript runs in `npm test`. React code needs packages this site does not have, so `scripts/verify-react-course.ts` builds a throwaway project from the course's own starter and runs it there.
- **Progress:** exercises return on the right day, pace skips Tết and catch-up days, and a simulated plan change never reopens a finished day at any stopping point.
- **API:** the same cases as the French route.
- **Browser:** Today, ticking, an exercise, a review round, a checkpoint, the selector on all pages, and no sideways scrolling at 375 pixels.
- Type check, production build, and a look at the page on desktop and phone sizes.

## Open questions

1. Which stacks do French-speaking hires use? Waiting for Chi. Needed by week 12.

Settled on 2026-12-22: the app is the Essay review desk; the learner studies for themselves, with no mentorship requirement to meet; and they already know the terminal, Git and browser tools.

## Not in this change

Weeks 9 to 24 in days, written review rounds for those weeks (a prompt has the agent plant bugs until then), an in-browser code editor, an in-app AI coach, and changes to the French plan.
