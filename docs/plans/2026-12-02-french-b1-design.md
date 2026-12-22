# French A0 → B1 track: design

Date: 2026-12-02. Status: approved ("i trust u. go").

## Why and for whom

The learner is a Vietnamese native speaker with IELTS 7.5 English. They teach English and have a software engineering degree, and they know no French. Capgemini Vietnam hires French speakers for some tracks and trains the engineering part, so French is the way in. The exact French bar is unknown, so the finish line covers both cases: be ready to pass DELF B1 and to hold a spoken, workplace-flavored interview at B1.

The app is a **progress bar and learning hub**. It sends the learner to the best free external resource for each step, and teaches in-app only where free resources are weak.

## Decisions

| Topic | Decision |
|---|---|
| Finish line | DELF B1 format (four skills, official samples) weighted toward speaking, listening and tech-workplace French |
| Time | Days 1–14 at 90 min (trial), then 120 min per day. 182 study days, about 357 hours |
| Pacing | Numbered study days, plus a pace indicator from a start date the learner sets. No calendar deadline |
| Money | Free resources only, plus LinkedIn Learning (already owned). No paid tutors |
| Content | Hub with gap lessons: external links for most work, in-app lessons where free resources are weak |
| Tracking | Day checklist, hours log, can-do checkpoints, mock exam scores |
| AI | In-app French coach (writing correction, role-plays, questions) plus copyable prompts for voice practice in ChatGPT or Gemini |
| Explanations | English, contrasting French with English, with short Vietnamese notes where Vietnamese helps |
| Build | New `/french` track; AWS and OPSWAT code untouched except the track selector |
| Plan depth | Days 1–56 written day by day; weeks 9–26 written at week level and refined into days later |

## Research corrections to the starting plan (Gemini)

Verified on 2026-12-02:

- FUN MOOC "Vivre en France" A1/A2/B1 and "Travailler en France" are archived (404, enrollment closed end of 2023). Not used.
- InnerFrench ended in September 2026. The episode archive is still useful as a B1 stretch.
- TV5MONDE has no DELF section. DELF prep uses France Éducation International's official sample papers.
- Kwiziq free tier is 10 quizzes a month; Easy French transcripts are for paying members; Refold's French deck is paid. Each is used only where its free part is enough.

## Curriculum

| Phase | Study days | Minutes/day | Hours by end | Spine | Listening |
|---|---|---|---|---|---|
| Trial | 1–14 | 90 | 21 | Lawless French pronunciation, in-app sound lessons, TV5MONDE *Première classe* module 1 | French Comprehensible Input A1 videos 1–13 and 15 (built for zero) |
| A1 | 15–56 | 120 | 105 | *Première classe* modules 2–7, Lawless *French for Beginners* units 1–15 | French Comprehensible Input A1, RFI *Les voisins du 12 bis*, Easy French A1, Alice Ayel |
| A2 | 57–119 (weeks 9–17) | 120 | 231 | *Français Interactif* (UT Austin) chapters 6–13, Lawless units 16–30, TV5MONDE A2 and *La grammaire en A2* | French Comprehensible Input A2, Easy French A2–B1 |
| B1 | 120–182 (weeks 18–26) | 120 | 357 | TV5MONDE B1 and *Mieux se comprendre*, LinkedIn Learning in French, official DELF B1 samples | RFI *Journal en français facile*, InnerFrench archive |

A 120-minute day: 20 min Anki (5000-word deck plus the Tatoeba sentence deck), about 40 min main course, about 35 min listening and shadowing, about 25 min output alternating speaking and writing. A trial day: 20 min Anki, 30 min sounds, 40 min main course. Speaking with people (Tandem, HelloTalk free tiers) starts in week 6; the coach is available from day 1.

Milestones:

- Day 14: go/no-go. Trial can-do check, plus the two questions for Chi (which stacks French hires land in, which French level gets someone hired).
- Can-do checkpoints at the end of A1 (day 56), A2 (day 119) and B1 (day 182). Statements are our own paraphrase of the Council of Europe self-assessment grid, plus workplace statements.
- Mocks: official DELF A1 sample on day 55 (speaking on day 56), so the end of A1 has objective evidence and not only a self-rating; official DELF A2 sample at the end of A2, official DELF B1 sample 1 in week 20, sample 2 in week 24, and a retake of the weaker skills in week 26. Pass rule: 50/100 overall and at least 5/25 per skill.
- Learning loop (added after a learning-experience review): a finished day stays in Today with a prompt to log and mark it, instead of swapping to the next day under the cursor; lessons open inside their task; every correction from the coach or a partner becomes an Anki card (your sentence on the front, the fix on the back); A2/B1 listening tasks end with a spoken retelling; planning weeks show a typical study day computed from their tasks; returning learners get a one-line intro so Today is near the top on a phone.
- Optional real exam: HCMC DELF B1 on 18 Jul 2027 (registration 21 Jun – 2 Jul, 2,400,000 VND), with 16 May 2027 as a stretch. The page shows all 2027 HCMC sessions and highlights the first one after the projected finish.

In-app gap lessons (written now, all scheduled in days 1–56): French vowels for a Vietnamese and English speaker; nasal vowels; the French r and silent endings; rhythm, liaison and intonation versus tones; gender and articles; verbs as a system (with tu/vous compared to Vietnamese pronouns); negation and questions; cognates and false friends with tech vocabulary; introducing yourself at work; the passé composé versus the English present perfect. A2/B1 gap lessons (tech French for standups and bugs, imparfait versus passé composé, y/en, the subjunctive, DELF B1 writing and speaking strategy) are written when those weeks are refined into days.

### Bounded tasks and the ledger (added 2026-12-03)

The learner asked how much of each link to do, and noticed numbers were missing. Every linked page was then opened and measured (Première classe exercise counts per series, Lawless sections, word counts and audio clips, RFI episode lengths and transcripts, every YouTube video's length), and the plan was rewritten from that data:

- Every task has a **scope** (exactly which parts of the link, with counts), a **skip** (what on the page to leave, and when it comes back) and a **done when** (an observable stop condition). Choices the learner makes are bounded and named, for example "the 15 foods you actually eat". When a task's minutes run out, the learner stops anyway and marks the day "took longer".
- Lawless units 1–15 are assigned page by page to days 15–53, each page with its own scope and check, instead of "work through unit N".
- Numbers get two in-app lessons: 0–69, ages and small prices on day 3, before Première classe uses ages; and 70 up, phone numbers, years and the 24-hour clock on day 12, before the phone-number series on day 18. Lawless reviews them on day 22, telling time follows on day 25 and dates on day 29.
- A **ledger** in `src/lib/french/syllabus.ts` lists about 100 concepts. Each task tags what it `teaches` and what it `uses`; each checkpoint statement lists what it `requires`. Tests check that nothing is used before an earlier task taught it, that every concept is taught, and that every checkpoint only asks for what was taught by its day. This caught, for example, week 15's writing asking for *depuis* a week before Français Interactif teaches it. Each day on the page lists what it introduces and which earlier days it builds on.
- Listening tasks link the exact episode or video with its length. Days 1–14 use only French Comprehensible Input A1, which is made for people with no French. RFI *Les voisins du 12 bis* (natural speed, English narration, no transcript; its exercises appear only after accepting RFI's cookie banner, which is the learner's choice) starts on day 15 and alternates with FCI A1 videos 15–22 until day 28, then with Easy French until day 40. RFI *Parlez-vous Paris?* is not scheduled: its French is B1 (RFI labels its exercises "niveau B1").
- Pace fix (2026-12-06), from the learner's marks: day 2 took over two hours against 90 minutes, and the vowels lesson ran long. The four sound lessons (days 2, 4, 6, 8) are about 2,000 words with mouth practice, so they now get 40 minutes; on those days Première classe drops to 20 minutes with a read-along replay of only the hardest video, and the video slot to 10 minutes (one pass). FCI videos 6 and 7 swap so the 11-minute review falls on a 15-minute day. Lessons now point to the in-app play buttons instead of searching YouGlish or Forvo for single words.
- Difficulty audit (2026-12-03): every linked page was opened and judged against what the course has taught by that day. The fixes: authentic clips get a scaffold (open the transcript first, or listen for gist), native-speed listening texts in the A1 weeks become culture readings in English first, tasks whose page lacks what the done-when tests give the missing fact in the task, counts match the pages, RFI's news starts with headlines and one story, and InnerFrench is one early episode a week.

## The page (`/french`)

Header: brand, the shared track selector (gains "French · A0→B1" on all three existing pages), save indicator, theme toggle.

Sections, linked from a sticky index that also shows progress:

1. **Today.** The next unfinished day or week, expanded: tasks with checkboxes, minutes, the exact external link and a one-line instruction. Shortcut to tick the whole day. A time log form prefilled with the unit's planned minutes. "Start day 1 today" sets the start date when none is set.
2. **Progress panel (in the index).** Study days done out of 182; hours logged out of about 357, against hours planned by now; pace ("3 days behind a 6-month finish") and projected finish date; the DELF session that fits.
3. **Plan.** Four collapsible phases listing every unit with its done count. Any unit can be opened and ticked. Units carry the same "took longer" and "lost me" marks as OPSWAT lessons, plus a "Copy for Claude" export, which is the input for refining later weeks.
4. **Lessons.** The in-app gap lessons, using the existing lesson view (problem, sections, worked example, misconception, recap, three checks, sources).
5. **Checkpoints.** Four can-do lists, each statement rated "Not yet / With help / Yes".
6. **Mock exams.** Each mock lists its official documents (candidate paper, marking key, audio, grids) and takes four scores out of 25. Shows total, per-skill minimum and pass/fail, and keeps history.
7. **Coach.** Three modes: correct my writing, role-play (scenario list by level), ask about French. Level defaults to the current phase. Chats are not saved. Below it, copyable prompts for voice practice in ChatGPT or Gemini.
8. **Resources.** Grouped by skill, each with what is free. A "not used, and why" list records the rejected resources.

## Speaking first (2026-12-22)

A review of the whole plan found that only about 6% of the time was spent speaking, most role-plays were typed, and nothing had slack. The learner approved these changes:

- **Something said aloud every study day.** From day 10, the days on the pronunciation half of a *Première classe* step make the culture series optional and spend ten minutes speaking. Vocabulary and grammar days have a spoken output slot, and writing moves to the other days. Role-plays are spoken with Gemini Live; the typed coach stays as a fallback. Live cannot open Gems or notebooks, so every prompt is pasted into a normal chat first.
- **Interview answers.** Eight answers in `answers.ts`, introduced one a week from week 3 and extended at A2 and B1, rehearsed three times with rising speed.
- **Catch-up days.** 25 units of kind `catchup`, one after every seven study days except the last. They are not study days, so day numbers and the 182 total do not change. Each has 45 light minutes: Anki reviews, old lesson checks, interview answers from memory, and the ear test or a two-sentence dictation. Every fourth one is a recording of the same introduction. `planBreaks` leaves out Tết (4 to 10 February 2027). A learner exactly on plan from 4 December 2026 finishes on 5 July 2027.
- **Anki.** Ten new words a day throughout, no sentence deck, at most three own cards a day, and only correct French on the back.
- **Word endings.** New lesson `fr-sounds-endings` on day 23, with a self-test first because good English may already cover it. The Lawless pages on single letters that repeated the trial are gone.
- **Ear test.** `ear.ts` and `FrenchEarTest.tsx`: minimal pairs with up to four native speakers per word. `scripts/french-ear-audio.ts` keeps only Lingua Libre speakers who live in France and list French as native. It replaces tests on the learner's own recordings. Scores are not saved.
- **A2 and B1.** One Lawless hour a week instead of two, keeping only what Français Interactif leaves out. The time goes to interview answers and one short graded text a week. In B1 it comes from one TV5MONDE slot and part of LinkedIn. Easy French tasks name one feature of casual speech to notice each week.
- **Coach.** "Hints first" marks the mistakes, the learner repairs them, and then the corrections appear.

**Saved progress.** `progress.plan` records the plan version. Progress saved under plan 1 is carried over once: a day that was finished stays finished, so its new tasks count as done, and catch-up days already passed count as taken. A test runs this for every possible stopping point.

## Pronunciation buttons (2026-12-05)

Every French word or phrase the course sets in italics, in lessons, tasks and coach replies, gets a small speaker button after it. Audio comes in three tiers, best first:

1. **Human recording** from Lingua Libre (Wikimedia Commons, CC BY-SA 4.0). Only speakers whose residence is in France count, and each item takes the speaker who covers the most items, so one voice dominates (Sartus85 for most words). The Commons mp3 transcode is copied into `public/audio/fr/`; Wikimedia throttles scripted downloads, so each script run copies for at most 15 minutes and recordings not yet copied play from Commons.
2. **Generated voice** (OpenAI `gpt-4o-mini-tts`, voice `marin`, told to speak standard Paris French) for items with no recording, mostly phrases. `GET /api/french/say?k=<key>` makes the clip on first play with the deployment's OpenAI key, and the CDN keeps it for a year. It speaks only keys the manifest marks as generated, in the course's own wording, so the key cannot be used for arbitrary audio; it is rate limited and returns 503 without a key, when the browser voice takes over.
3. **The browser's French voice** for italics with no file, such as coach replies, and whenever a file fails to load.

`src/lib/french/pronounce.ts` decides what gets a button and what is said. Vietnamese, English titles, single letters and spelling fragments (*-ez*, *eu*) get none, because a word recording would teach the wrong sound. `scripts/french-audio.ts` rebuilds `pronunciations.json` and the copied recordings, fetching only what is missing. Coverage on 2026-12-05: 1,048 items; 412 have a human recording (about 93% of single words), 636 use the generated voice. A test fails when course text gains an italic French item without audio. Inline rich text (task titles inside checkbox labels) gets no button, because a button there would toggle the checkbox. The Resources section credits Lingua Libre, and each button's tooltip names its speaker.

## Architecture

- `src/lib/french/types.ts`: resources, tasks, units (a unit is a day or a week, with `startDay` and `length`), phases, checkpoints, mocks.
- `src/lib/french/resources.ts`: the resource registry. Tasks reference resources by id and may carry a deeper URL.
- `src/lib/french/plan-trial-a1.ts`, `plan-a2-b1.ts`, `plan.ts`: units and phases; `plan.ts` assembles and exposes helpers.
- `src/lib/french/assessment.ts`: can-do checkpoints, mocks, DELF sessions.
- `src/lib/french/progress.ts`: the zod schema and pure functions for study days done, hours, pace, projected finish, mock results.
- `src/lib/french/coach.ts`: coach modes, scenarios, the instruction builder and the copyable prompts.
- `src/lib/french/lessons/`: gap lessons, typed as the existing `InterviewLesson` and shown with the existing `InterviewLessonView`.
- `src/app/api/french/progress/route.ts`: GET/PUT on a new `frenchWorkspaceId` row in `ai_cert_progress`, same compare-and-set as the other tracks. No schema migration.
- `src/app/api/french/coach/route.ts`: POST, same-origin, validated, rate limited, `getOpenAIClient()`; without a key it returns 503 and the page points to the copyable prompts.
- `src/components/FrenchCourse.tsx` with focused children (`FrenchCoach`, `FrenchCheckpoints`, `FrenchMocks`, `FeedbackMarks`); styles reuse `InterviewPrep.module.css` plus `FrenchCourse.module.css`. Saving uses the existing `useSavedProgress` hook and `SaveIndicator`.

Saved progress: `{ startDate?, checked[], log[{ id, date, minutes, note? }], cando{ statementId: no|help|yes }, mocks[{ id, mockId, date, listening, reading, writing, speaking }], feedback{ id: { longer?, lost?, note? } } }`. Unknown ids are dropped on load so content edits never break old progress.

## Errors

- Load or save failures use the existing hook: drafts kept in session storage, retry, conflict detection across tabs.
- The coach returns 400 for invalid input, 403 for another origin, 413 for oversized input, 429 when rate limited and 503 when OpenAI is unavailable or unconfigured. The page shows the message and keeps the typed text.
- External links open in a new tab. A dead link is a content fix, found by the link check below.

## Testing

- Unit (`tests/french-course.test.ts`): unique ids; day numbers contiguous from 1 to 182; every unit's task minutes equal its phase budget times its length; every task's resource exists and every URL is https; every gap lesson follows the lesson contract and is scheduled exactly once; every task has a done-when, every linked task a scope, and every course or listening task a skip; the ledger holds (nothing used before it is taught, every concept taught, checkpoints only require what was taught by their day); numbers are taught in the trial; pace, hours and projected-finish math; mock pass rule; schema accepts valid progress and rejects bad ids, scores and oversize notes; the PUT route rejects other origins and malformed bodies; the coach route rejects bad input before calling OpenAI and builds level-appropriate instructions.
- Browser (`tests/browser/french.spec.ts`), with the progress API mocked: Today shows day 1, ticking saves, start date and time log save and update the progress panel, a gap lesson opens, a mock score shows pass/fail, the selector lists all four tracks, the page fits a 375-px screen.
- `npm test`, `npm run typecheck`, `npm run build`, `npm run test:browser`.

## Later (not in this change)

Refining weeks 9–26 into days, with their gap lessons, when the learner reaches week 8 and shares their marks. Saving coach chats.
