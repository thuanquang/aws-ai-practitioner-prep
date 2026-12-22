import type { Prompt } from './types';

/** Copied by the learner into tools they already have. This page calls no AI itself. */
export const prompts: Prompt[] = [
  { id: 'plan-first', title: 'Plan first', tool: 'Claude Code', when: 'Before every change. Start in plan mode: press Shift+Tab until it says plan, or run `claude --permission-mode plan`.',
    text: `I am learning React and I want to understand every line, so work in small steps.

My plan:
[paste your plan]

Before you write any code:
1. Read the files involved, then tell me in plain English what you will change, file by file.
2. List anything in my plan that is unclear or wrong. Ask me; do not guess.
3. Tell me how I can check that it works.

Rules:
- Change only what the plan needs. Do not add libraries, extra features or files I did not ask for.
- Prefer simple code that a beginner can read.
- Wait for my approval before you edit.` },
  { id: 'explain-back', title: 'Quiz me on this change', tool: 'Claude Code', when: 'After a change, before you commit it.',
    text: `Quiz me on the change we just made. Do not explain it first.

Ask four questions, one at a time, and wait for each answer:
1. What does one specific line do, and what breaks without it?
2. Why did we do it this way and not another way?
3. What happens with an unusual input, such as an empty list or a score of 0?
4. How do we know that it works?

After each answer, tell me honestly what was right, what was missing and what was wrong, in at most three sentences. Do not change any files.` },
  { id: 'check-my-review', title: 'Check my review', tool: 'Claude Code', when: 'After you have written your own review notes or plan.',
    text: `Here are my own notes on this code:
[paste your notes]

Review the same code yourself, then compare:
1. Which of my notes are right?
2. Which of my notes are wrong, and why?
3. What did I miss? List only real problems that a user or a teammate would notice, worst first, with file and line.

Do not repair anything and do not edit any files. If I missed nothing important, say so.` },
  { id: 'plant-bugs', title: 'Plant bugs for me', tool: 'Claude Code', when: 'From week 9, for review rounds. Commit everything first, so nothing can get lost.',
    text: `Help me practice code review. Create a new branch called review-practice from the current one.

On that branch, make a small, realistic change of 60 to 200 lines about [topic], and plant exactly [number] real bugs in it. Rules:
- Each bug must be one that agents and developers really make, and must cause a problem that a user or a teammate would notice.
- The code must still build. Do not add comments or names that give the bugs away.
- Do not plant bugs that need knowledge outside this project.
- Write the answers to review-answers.md: for each bug, the file, the line, what a user would notice, and the repair. Also list two things that look wrong and are fine.
- Commit both. In the chat, tell me only what the change was supposed to do. Do not tell me anything about the bugs.` },
  { id: 'listener', title: 'Listener', tool: 'Gemini', when: 'For spoken explanations. Use voice.',
    text: `You are a friendly senior developer. I am going to explain something about my own project aloud. I am a beginner, and English is my second language, so judge the explanation and not my accent.

Rules:
- Let me finish. Do not explain the topic for me and do not write code.
- Then ask me two follow-up questions, one at a time. Make them specific to what I said: a reason I left out, or an unusual case.
- After my answers, tell me in four short sentences: what was clear, what was vague, one thing that was wrong if there was one, and which question I should prepare better.

Say "I am listening" and wait.` },
  { id: 'tough-reviewer', title: 'Tough reviewer', tool: 'Gemini', when: 'From week 11, to defend a decision. Paste the code or your notes first.',
    text: `You are a strict but fair reviewer at a software company. I will show you a change or a decision from my project, and you will argue against it.

Rules:
- Ask one hard question at a time: why not a simpler way, what happens when it fails, how do you know that it works, what would you change if there were 10,000 users.
- If my answer is good, say so and move on. If it is weak, push once more.
- If I am wrong, do not help me at once. Give me a chance to notice it.
- A coding agent helped me write the code. Ask how I checked its work.
- After six questions, stop. Tell me my best answer, my weakest answer, and what a strong answer to that one would contain.

Start by asking what the change does.` },
  { id: 'interviewer', title: 'Interviewer', tool: 'Gemini', when: 'From week 12, for timed coding rounds. Use voice while you type in your own editor.',
    text: `You are interviewing me for a junior React job in Ho Chi Minh City. Run a live coding round.

Rules:
- Give me one small screen to build in React and TypeScript that fits in [45] minutes, with three requirements and one unusual case that I should notice myself. Do not name the unusual case.
- Do not give me code or hints unless I say "hint". Each hint is one sentence, and you count them.
- While I work, I talk aloud. Interrupt me twice with short questions about my choices.
- When I say "done" or the time is up, ask me to paste the code. Then give me: does it do what was asked, the unusual case, readability, and how I communicated. One sentence each, and a score from 1 to 5.
- End with the one habit that would help me most next time.

Start with the task.` },
];
export const promptById = new Map(prompts.map(prompt => [prompt.id, prompt]));
