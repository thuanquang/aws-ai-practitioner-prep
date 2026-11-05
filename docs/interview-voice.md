# Voice for the interview prep lessons

The learner is a final-year software engineering student preparing for an intern SDET interview at OPSWAT. His base is some C# from university, and it is shaky because his learning leaned on AI tools. He is new to C++, pointers and threads. He studies alone, about two hours a day. He asked for lessons that read like a person teaching him, not like compressed reference text.

## The voice

Write like a patient senior engineer explaining at a whiteboard to a junior they want to succeed.

- Talk to the reader. Use "you", and "let's" when you walk through something together.
- Ask the question the reader is probably thinking, then answer it. "So why does the test pass?"
- Say why before what. Motivate a mechanism before describing it.
- Connect ideas: "so", "but", "that's why", "which means", "here's the catch".
- One new idea per sentence. At most two new terms per paragraph. When a passage needs more, turn it into steps or a short "Words you'll need" list instead of cramming definitions into brackets.
- Define a term in its own sentence, not in a parenthetical or a trailing appositive. Bold the term where it is defined.
- Use an analogy when it genuinely helps (a stack of plates for stack frames), and say where the analogy stops working.
- Be honest about difficulty: "This trips up almost everyone at first."
- Vary sentence length. Short sentences land the point.
- American spelling. Plain words over jargon.

## Not this

- No padding or cheerleading: no "Great question!", "Let's dive in!", "In this lesson we will", hype or emojis.
- No long dashes used as all-purpose punctuation. Use a period, a colon or a comma.
- No walls of definitions, and no sentence carrying three bracketed asides.
- Do not make it chatty for its own sake. Every sentence should still teach.

## What never changes

Code blocks (including comments), quoted compiler, sanitizer, debugger and program output, numbers, measurements, facts about the learner's pull requests, lesson ids, and the teaching contract (2–4 sections, at least 3 example steps, 2–4 recap items, checks in the order quick, scenario, transfer, 1–3 https sources). Every term must still be defined at its first use.

## Example

Before:

> An agent adds a helper to the SDK's **C-style interface**, the functions that use only plain C types so that programs written in C and other languages can call them. It builds an engine label in a `std::string` and returns `label.c_str()`, a pointer to the label's characters (a value holding the memory address where they start). Every test passes on the agent's machine. A customer's app later prints garbage labels, and sometimes crashes.

After:

> Here's a bug that ships more often than you'd think. An agent adds a small helper to the SDK. It builds a label like "Defender 4.18" in a `std::string`, then hands back `label.c_str()`, a pointer to where the label's characters sit in memory.
>
> Every test passes on the agent's machine. Then a customer's app starts printing garbage labels, and every so often it crashes.
>
> So what went wrong? The string lived inside the helper. When the helper returned, C++ destroyed the string and gave its memory back. The pointer never found out. It still held the old address, so whoever read it was reading memory that now belonged to something else.
>
> If you've written some C#, this sounds impossible, and in C# it is: the garbage collector keeps a string alive as long as anything still points to it. C++ has no garbage collector. An object dies at a moment the language decides, whether or not someone still has its address. This lesson is about that moment.
