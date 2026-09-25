# How this app teaches

The purpose is to get better every day. A day is a self-contained learning session, with no exam deadline, required outside reading, or assumed Cloud Practitioner knowledge. SAA may build on AI Practitioner knowledge, but must explain infrastructure concepts from the beginning. These rules apply to future courses as well as the two current tracks.

## Write the explanation before writing the assessment

1. Start with a concrete problem the learner can picture. Introduce a service only after the problem gives it a purpose.
2. Define each technical term at its first use. Expand an acronym and explain what it does; an expanded name alone is not an explanation. Teach any prerequisite locally, or split the lesson into a coherent earlier session.
3. Explain the mechanism and the reason for it. Show who makes a request, where information goes, what is checked, what changes, and what happens on failure. Avoid unsupported absolutes and product-name lists.
4. Work a specific example in at least three steps. Include the inputs/requirements, the decision, and the observed result. Show a close alternative and why it fails this requirement.
5. Address a plausible misconception. Give learners a chance to predict before opening the explanation. Finish with two or three ideas they can now explain.
6. Write three distinct questions: a quick check, a design scenario, and a transfer question. Each must be answerable from this lesson. Hints should help reason about the actual concept; explanations should explain the right choice and the nearest alternatives. Do not introduce unexplained jargon in distractors.
7. Link the primary documentation used to verify details. These links are optional references. Do not ask a learner to read elsewhere to make the core explanation usable. Prefer text; use video only when seeing a demonstration materially helps.

## Data and display contract

Tutorials implement `LessonTutorial` in `src/lib/certification/tutorial.ts` and are keyed by stable course lesson IDs. Each has a scenario, explanatory sections, a worked example, misconception, recap, checks and sources. `LessonTeaching` displays the same tutorial in Today and the lesson library; the handbook exports the same content.

The parent course assembles two ungraded starting questions (plus earlier recall), teaching with decisions, a design scenario, and an end check for every taught lesson. Retries must remain on the same concept; an unrelated question can never establish mastery. Saved answers, previous completed days, notes and practice history must remain readable after copy changes. New questions use distinct IDs so old completion never fabricates new answers.

After the core end check, include the full related bank quiz. Imported questions match the day's topic tags; guided checks match exact lesson IDs. Show the full count, use resumable untimed batches, keep skipped/missed questions available, and save day-specific passed questions. Broad topic banks may span several sittings; explain this up front. Previous completion marks remain intact when adding bank quizzes.

## Editorial acceptance

Read each lesson as someone seeing the terminology for the first time. Ask: could the learner explain why this works, predict a changed situation, and understand the wrong options using only this page? If not, add the missing explanation or reduce the scope. Word counts and structural tests cannot substitute for this review.

Ordinary days target 60–90 minutes including reflection and exercises; the displayed duration is a suggestion. Split independent problems rather than rushing through more names. Preserve freedom to browse ahead and previous completion when restructuring. Full skill checks remain explicit longer sessions followed by separate review. After the course, continue weak-topic and older-topic practice.

## Readable text and formulas

Learning content uses the shared `RichText` renderer in lessons, practice, reviews, references, coach messages and note previews. Use Markdown deliberately:

- Separate ideas with blank lines. Existing single line breaks are also preserved.
- Use short headings and bullets for facts, numbered lists for processes, and nested lists for subcases.
- Use tables for comparisons and fenced code blocks for policies or code. These scroll independently on small screens.
- Use bold for key terms and inline code for literal identifiers. Explain jargon alongside the term.
- Use `$$...$$` for inline LaTeX, or put the double-dollar delimiters on their own lines for a displayed formula. Single-dollar amounts remain literal currency.
- Question prompts and answer labels support inline formatting. Keep their structure simple; put longer lists and tables in explanations.
- Raw HTML is displayed as escaped text, never executed. No HTML is required. Markdown images display their alternative text.

Preserve Markdown when importing question banks. Do not flatten whitespace or strip list/emphasis markers from explanations. Keep question IDs, options and answer keys stable when repairing presentation. Do not automatically split prose into guessed bullets: restore source structure or author the organization explicitly.
