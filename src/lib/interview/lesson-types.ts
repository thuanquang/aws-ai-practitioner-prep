/**
 * One interview lesson, following docs/lesson-authoring.md: start from a concrete problem,
 * define terms at first use, explain the mechanism, work an example, correct a misconception,
 * then check understanding. All strings are Markdown rendered by RichText.
 */
export type InterviewLesson = {
  /** Honest study time in minutes, including the worked example and the three checks. */
  minutes: number;
  /** A concrete situation the learner can picture, 2–4 sentences. */
  problem: string;
  /** 2–4 explanatory sections. Define every term at first use. Code goes in fenced blocks. */
  sections: { title: string; body: string }[];
  /** A worked example in at least three steps, ending with the observed result and why. */
  example: { title: string; steps: string[]; result: string };
  /** What a coding agent typically gets wrong here, shown with code where useful, and how to catch it. */
  agentMistake?: string;
  /** Concrete ways to prove it: commands, tests, tools, measurements. */
  verify?: string;
  misconception: { claim: string; correction: string };
  /** 2–4 ideas the learner can now explain. */
  recap: string[];
  /** Exactly three: a quick check, a scenario, and a transfer question. Answers are revealed on demand. */
  checks: { kind: 'quick' | 'scenario' | 'transfer'; question: string; answer: string }[];
  /** 1–3 primary references used to verify details. Optional reading. */
  sources: { title: string; url: string }[];
};

export type InterviewLessonSet = Record<string, InterviewLesson>;

/**
 * A problem to solve alone after a coding lesson. The prompt is restated in our own words
 * (never copied from the problem site); hint and solution stay hidden until asked for.
 */
export type PracticeProblem = {
  title: string;
  /** The problem on its site, for the official statement and judge. */
  url: string;
  level: 'warm-up' | 'easy' | 'medium';
  /** The problem restated in our own words (never copied from the site), with one small input and output. */
  prompt: string;
  /** A nudge toward the pattern, without giving the solution away. */
  hint: string;
  /** The plan in words, a complete C++ solution in a fenced block, and a walk-through of one input. */
  solution: string;
  /** Time and extra memory, with a one-clause reason, e.g. "O(n) time: one pass; O(n) memory: the set". */
  complexity: string;
};
export type PracticeSet = Record<string, PracticeProblem[]>;
