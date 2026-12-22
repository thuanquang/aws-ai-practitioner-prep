# AWS Certification Prep

[![App checks](https://github.com/thuanquang/aws-ai-practitioner-prep/actions/workflows/ci.yml/badge.svg)](https://github.com/thuanquang/aws-ai-practitioner-prep/actions/workflows/ci.yml)

Two progress-based learning tracks in one app:

- **AI Practitioner (AIF-C01):** foundations, model selection, generative systems, responsible AI, security and governance. Two separate 90-minute mocks.
- **Solutions Architect – Associate (SAA-C03):** infrastructure explained from the beginning, then architectural decisions across security, resilience, performance and cost. Two separate 130-minute mocks. Passing AI Practitioner does not imply Cloud Practitioner or infrastructure knowledge.

**Every learning and application day targets 75 minutes total.** Its explicit plan includes recall, teaching, a worked example, independent reasoning, the entire assigned bank and reflection. Dense topics continue in separate application sessions with changed requirements. Individual pace and mistakes may require another sitting; progress saves without a calendar deadline. Browse any day freely. Full timed mocks are separate exam-length sessions, and complete mistake review uses repeatable 75-minute sittings.

**Today** teaches mechanisms and plausible alternatives before assessment. Define the decisive requirement, trace the result, reject the nearest alternative, then change a condition and reconsider. Saved reasoning notes, worked examples, Markdown/math and optional English/Vietnamese coaching support that work. Outside reading and video are optional.

**Bank assignment is explicit and versioned.** Every existing bank identity has a disposition with tested concepts, prerequisites, a primary teaching unit, exact preparation sections, distractor distinctions and review evidence. Broad source tags do not assign questions. Every approved question is required once in primary teaching, with intentional later recall and mock repetition disclosed. Untimed batches resume after reload; skipped and missed questions remain required. Corrections get new identities, and flawed items have recorded exclusion reasons.

**Completion is separate from readiness evidence.** Retries can complete a session. Independent evidence instead distinguishes first unaided answers, concept-level delayed recall, mixed scenarios, timed mocks, sample sizes and review of every wrong, skipped or flagged answer. Familiar-bank scores are not a pass prediction. Repeating a mock cannot erase an earlier unfinished repair queue.

The Certification selector switches between `/certification` and `/certification/saa`. Both tracks retain historical answers, notes, bookmarks, chats, active sessions, course checks and previous completion. Revised lessons receive new checks; only identical question versions transfer bank credit. Frozen question snapshots preserve historical scoring, with lossless shared storage to avoid repeating the same content in every saved session.

Today, the lesson library and the downloadable guide share explanations. Historical questions and the previous calendar plan remain accessible as archives. Follow [Lesson authoring](docs/lesson-authoring.md) for future content. The [execution checklist](docs/verification/2026-09-26-redesign-execution.md) and [complete curriculum ledger](docs/verification/2026-09-26-redesign-completion.json) record exact session counts, bank dispositions, official-objective coverage and release checks. Run `npm run verify:curriculum`; unresolved review or preparation gaps fail the check.

## French, from zero to B1

`/french` is a progress hub for learning French from scratch to CEFR B1, aimed at the DELF B1 exam and at working in a French-speaking tech team. Pick it from the same selector.

- **Plan:** 182 study days. A 14-day trial at 90 minutes a day, then 2 hours a day. Days 1–56 (A1) are planned day by day; weeks 9–26 (A2, then B1) week by week. A day counts once all its tasks are ticked; a week earns its share of seven days.
- **Pace:** set a start date, and the panel compares study days done with calendar days, projects a finish date and names the Ho Chi Minh City DELF B1 session that fits.
- **Hub first:** most tasks link to the exact module, unit, episode or playlist on free sites (TV5MONDE, Lawless French, Français Interactif, RFI, Easy French and others). Twelve in-app lessons fill the gaps: French sounds, numbers, core grammar, cognates and a work self-introduction, in English with Vietnamese notes.
- **Bounded tasks:** every task says what to do on the linked page (with counts), what to skip and when it comes back, and when it is done. A ledger (`src/lib/french/syllabus.ts`) tags what each task teaches and relies on, and a test fails if any day relies on something no earlier day taught.
- **Evidence:** can-do checkpoints on days 14, 56, 119 and 182, and official DELF sample papers on day 55 (A1), in week 17 (A2) and in weeks 20, 24 and 26 (B1). A mock passes at 50/100 with at least 5/25 in every skill.
- **Learning loop:** a finished day stays on screen to log and mark; lessons open inside their day; every correction from the coach or a partner becomes an Anki card; A2 and B1 weeks show what a typical study day looks like.
- **Coach:** writing correction, role-plays and questions, using the same optional `OPENAI_API_KEY`. Copyable prompts cover spoken practice in ChatGPT or Gemini voice mode.

French progress is stored separately from the AWS and interview tracks. The [design](docs/plans/2026-12-02-french-b1-design.md) records the decisions and sources. Links and DELF dates were checked in December 2026.

## React, agent-first

`/react` is a course for someone who knows a little HTML and CSS and almost no JavaScript. A coding agent writes most of the code; the learner plans the change, reads the code, predicts what it does, finds the mistakes, tests it and explains it. Pick it from the same selector.

- **Plan:** 168 study days. A 14-day trial at 60 minutes a day, then 90. Days 1 to 56 (JavaScript, the web, TypeScript, React) are planned day by day; weeks 9 to 24 (testing, a full app, C# and ASP.NET Core, interviews) week by week. A light catch-up day follows every seven study days, and Tết, 4 to 10 February 2027, is off. The pace panel counts both.
- **Hub first:** tasks link to the exact page of react.dev and other official docs, or to named LinkedIn Learning videos with their lengths. Nine in-app lessons cover what those leave out, such as planning with an agent, reading a diff and reviewing a React component.
- **By hand, no AI:** twelve short exercises. One solved alone returns after 3, 7 and 21 study days, and one that needed help returns on the next study day.
- **Review rounds:** ten changes written by an agent, with 35 known bugs planted in them. Missed bug types return on catch-up days.
- **Evidence:** checkpoints on days 14, 56, 84, 126 and 168. The third one says when to start applying.
- **One app:** the Essay review desk grows through the whole course, in the learner's own repository.
- **Fast start:** Today appears first and the long sections follow. Math, French recordings and lesson texts load only when a lesson is opened, and browser tests fail if they slip into the first load or if the page jumps while it loads.

`src/lib/react/syllabus.ts` tags what each task teaches and uses, and a test fails if a day uses something no earlier day taught. Saved progress carries a plan version, so a changed plan never reopens a finished day.

`npm test` checks the plan, the JavaScript exercises and the predictions. The React and TypeScript code needs its own small project, so `npx tsx scripts/verify-react-course.ts` checks every solution, every listed mistake and every planted bug there. Its first lines say how to set that project up. The [design](docs/plans/2026-12-22-react-agent-first-design.md) records the decisions and sources. Links were checked in December 2026.

## Project and deployment

Private repository: [thuanquang/aws-ai-practitioner-prep](https://github.com/thuanquang/aws-ai-practitioner-prep).

Production: [AWS Certification Prep](https://aws-ai-practitioner-prep-henna.vercel.app).

The existing Vercel project is connected to this repository. Pushes to `main` deploy to production; pull requests receive Vercel previews. GitHub Actions runs the unit checks, production build and browser checks on pushes to `main` and pull requests. These checks do not use production credentials or modify your study history.

Keep `DATABASE_URL` and `OPENAI_API_KEY` in Vercel's environment settings and in your ignored local `.env.local` when needed. Never commit credentials. Repository privacy controls source access; it does not change the deployed website's access settings.

---

## Option 1: Run with Docker (easiest)

You only need [Docker Desktop](https://www.docker.com/products/docker-desktop/).

1. Unzip this folder and open a terminal inside it.
2. *(Optional, for the AI coach)* Make a copy of `.env.example` named `.env`. Paste your OpenAI API key after `OPENAI_API_KEY=`.
3. Start it:

   ```bash
   docker compose up -d --build
   ```

4. Open **http://localhost:3000**

The first start takes a few minutes. After that:

| To... | Run |
|---|---|
| Stop the app (progress is kept) | `docker compose down` |
| Start it again | `docker compose up -d` |
| Apply a newly added OpenAI key | `docker compose up -d` |
| Erase all progress and start over | `docker compose down -v`, then start again |

If port 3000 is already taken, change `"3000:3000"` to `"3001:3000"` in `docker-compose.yml` and open http://localhost:3001 instead.

---

## Option 2: Run without Docker

You need [Node.js](https://nodejs.org/) 20.9 or newer and a Postgres database. A free [Neon](https://neon.com) database works well: create a project and copy its connection string.

1. Make a copy of `.env.example` named `.env.local`. Fill in `DATABASE_URL` and, optionally, `OPENAI_API_KEY`.
2. Install, set up the database and start:

   ```bash
   npm install
   npm run db:setup
   npm run dev
   ```

3. Open **http://localhost:3000**

`npm run db:setup` is safe to run again.

---

## Put it online (optional)

1. Upload the folder to a **private** GitHub repository and import it into [Vercel](https://vercel.com).
2. In the Vercel project settings, add `DATABASE_URL` (a hosted database such as Neon) and, optionally, `OPENAI_API_KEY`.
3. On your computer, put the same `DATABASE_URL` in `.env.local` and run `npm run db:setup` once.

The app has no login. Anyone with the link would share the same progress and use your OpenAI credit. Turn on Vercel's **Deployment Protection** so only you can open it.

---

## Good to know

- **Readable learning content:** lessons, explanations, reviews, coach messages and note previews support Markdown lists, tables, code and LaTeX formulas. Use `$$...$$` for math; ordinary dollar prices stay literal. Source formatting is preserved during question imports.

- **AI coach:** optional. Without a key, everything else works and the coach says it's unavailable. Each message costs a small amount on your OpenAI account. The default model is `gpt-5.6-terra`; set `OPENAI_COACH_MODEL` to change it.
- **One person per copy:** each installation keeps one set of progress. There are no accounts.
- **AI Practitioner question sources:** 419 questions from CloudCertPrep and 528 from AWS AI Practitioner Exam Mock, both MIT-licensed. Existing community answer keys have not been audited question by question.
- **Solutions Architect question sources:** 130 original architecture scenarios with per-option rationales and AWS documentation links, 20 reviewed MIT-licensed CloudCertPrep starter questions, 280 MIT-licensed community study-guide questions, and 349 CertSafari questions with per-option explanations. The community guide and CertSafari questions have not received the same item-by-item AWS fact review as the original set. Source counts, revisions, exclusions and attribution are recorded in `public/certification/saa-source-notices.json`. Paid vendor banks and official AWS sample questions are linked rather than copied.
- **Course basis:** the SAA track follows the supplied video’s chapter sequence and uses original explanations and worked examples. The source video is about 50½ hours; the guided daily flow presents text first and treats video clips and AWS labs as optional depth. Current documentation takes precedence over historical course examples; service availability changes and unreliable publisher timestamps are explicitly noted.
- **Mocks:** 65 unique questions per session, with SAA allocations of 20 secure, 17 resilient, 15 performance and 13 cost questions. These approximate official domain weights. Questions can recur between sessions; the app prioritizes unseen questions and shows the repeat count. A small source is disabled for full mocks when it lacks enough questions.
- **Study quality:** explain why the nearest alternative fails, draw service interactions, and complete the practical exercises. The app's timed checks and reviews are for learning; repeated questions do not provide a calibrated exam prediction. Practice scores here are raw percentages, not AWS scaled scores.
- Content was researched in September 2026. Not affiliated with or endorsed by AWS.

## Verification and maintenance

```bash
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:browser
node scripts/check-saa-links.mjs
```

Browser checks simulate saves without changing your study data. An optional database integration test creates and removes its own temporary database on a local PostgreSQL server: set `RUN_DATABASE_TESTS=1` before running `npm test`. It verifies separate progress, stale-write rejection and cross-track validation. External source checks save an availability report in `docs/verification`; successful HTTP responses are not proof of factual accuracy.
