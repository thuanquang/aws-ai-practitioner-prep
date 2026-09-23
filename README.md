# AWS Certification Prep

[![App checks](https://github.com/thuanquang/aws-ai-practitioner-prep/actions/workflows/ci.yml/badge.svg)](https://github.com/thuanquang/aws-ai-practitioner-prep/actions/workflows/ci.yml)

Two study tracks in one app:

- **AI Practitioner (AIF-C01):** the existing course, 947 community practice questions, 90-minute mocks and 14-day study plan.
- **Solutions Architect – Associate (SAA-C03):** a companion to [Andrew Brown / freeCodeCamp’s full course](https://www.youtube.com/watch?v=c3Cn4xYfxJY), with 65 original reading lessons across 26 chapter groups, quick checks, 26 reference topics, 779 local practice questions, 130-minute mocks and a 28-day study plan. The bank contains 130 original scenarios, 20 reviewed CloudCertPrep questions, 280 attributed MIT-licensed community guide questions, and all 349 CertSafari questions imported with owner permission reported by the user. Community answers have not all been independently checked against current AWS documentation. [CertSafari’s original quiz](https://www.certsafari.com/aws/solutions-architect-associate) saves progress separately from this app.

Use the **Certification** selector at the top of the app to switch. Open `/certification` for AI Practitioner or `/certification/saa` for Solutions Architect. Each track saves its own answers, mastery, bookmarks, notes, coach chats, course checks and study days. Existing AI Practitioner progress is preserved.

Both tracks include a searchable question bank, targeted practice, missed-question review, optional English/Vietnamese AI coaching and a downloadable study guide. The Solutions Architect download contains the complete course companion, quick-check answers, references and plan.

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

- **AI coach:** optional. Without a key, everything else works and the coach says it's unavailable. Each message costs a small amount on your OpenAI account. The default model is `gpt-5.6-terra`; set `OPENAI_COACH_MODEL` to change it.
- **One person per copy:** each installation keeps one set of progress. There are no accounts.
- **AI Practitioner question sources:** 419 questions from CloudCertPrep and 528 from AWS AI Practitioner Exam Mock, both MIT-licensed. Existing community answer keys have not been audited question by question.
- **Solutions Architect question sources:** 130 original architecture scenarios with per-option rationales and AWS documentation links, 20 reviewed MIT-licensed CloudCertPrep starter questions, 280 MIT-licensed community study-guide questions, and 349 CertSafari questions with per-option explanations. The community guide and CertSafari questions have not received the same item-by-item AWS fact review as the original set. Source counts, revisions, exclusions and attribution are recorded in `public/certification/saa-source-notices.json`. Paid vendor banks and official AWS sample questions are linked rather than copied.
- **Course basis:** the SAA track follows the supplied video’s chapter sequence and uses original summaries rather than a copied transcript. The course is about 50½ hours; reading times in the app exclude video viewing and labs. The plan can be extended to fit your schedule. Current documentation takes precedence over historical course examples; service availability changes and unreliable publisher timestamps are explicitly noted.
- **Mocks:** 65 unique questions per session, with SAA allocations of 20 secure, 17 resilient, 15 performance and 13 cost questions. These approximate official domain weights. Questions can recur between sessions; the app prioritizes unseen questions and shows the repeat count. A small source is disabled for full mocks when it lacks enough questions.
- **Study quality:** explain why the nearest alternative fails, draw service interactions, and complete the practical exercises. Finishing the plan or memorizing a repeated bank is not evidence of readiness.
- **Final check:** before booking the exam, take an unseen official AWS practice exam. Practice scores here are raw percentages, not AWS scaled scores.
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
