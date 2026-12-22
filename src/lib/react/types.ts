import type { ConceptId } from './syllabus';

/**
 * The React track. A coding agent writes most of the code; the learner plans, predicts, reviews, tests
 * and explains it, and writes a small core by hand. See docs/plans/2026-12-22-react-agent-first-design.md.
 */

export type Skill = 'javascript' | 'web' | 'typescript' | 'react' | 'testing' | 'agent' | 'csharp' | 'ship' | 'interview' | 'tools';

export type ReactResource = {
  id: string;
  title: string;
  url: string;
  skill: Skill;
  /** Free, or something the learner already has. */
  cost: string;
  /** Why it is in the plan and how much of it is used. */
  detail: string;
};

/** The three parts of a study day. */
export type Part = 'learn' | 'hand' | 'agent';
export type TaskKind =
  | 'watch' | 'read' | 'practice' | 'lesson' | 'hand' | 'setup'
  | 'plan' | 'predict' | 'build' | 'review' | 'test' | 'explain' | 'checkpoint';
/** What a task leaves behind, so every day ends with something made and not only something read. */
export type Evidence = 'prediction' | 'review note' | 'test' | 'exercise' | 'explanation' | 'plan' | 'code';

export type ReactTask = {
  /** Unique across the plan, e.g. "d03-watch". A lesson task's id is the lesson id. */
  id: string;
  part: Part;
  kind: TaskKind;
  title: string;
  minutes: number;
  resource?: string;
  /** A deeper link than the resource's entry page. */
  url?: string;
  detail?: string;
  /** Exactly what to do, with counts, Markdown. */
  scope: string;
  /** What to leave alone, Markdown. */
  skip: string;
  /** An observable stop condition, Markdown. */
  doneWhen: string;
  leaves?: Evidence;
  teaches?: ConceptId[];
  /** Each must be taught by an earlier task, or known before the course. */
  uses?: ConceptId[];
  lessonId?: string;
  /** Exercises that start with this task. */
  exerciseIds?: string[];
  predictionId?: string;
  roundId?: string;
  checkpointId?: string;
  promptIds?: string[];
  /** The part of the page the task happens in, for a link to it. */
  section?: 'hand' | 'rounds' | 'lessons' | 'checkpoints' | 'prompts';
  /** The plan version that added this task. Left out for version 1. */
  since?: number;
};

export type PhaseId = 'trial' | 'core' | 'app' | 'api' | 'job';

export type PlanUnit = {
  /** "d01" to "d56" for days, "w09" to "w24" for weeks, "c01" to "c23" for catch-up days. */
  id: string;
  kind: 'day' | 'week' | 'catchup';
  phase: PhaseId;
  /** First study day covered. A catch-up day is not a study day: its startDay is the one it follows. */
  startDay: number;
  length: 1 | 7;
  focus: string;
  tasks: ReactTask[];
};

export type Phase = { id: PhaseId; title: string; dailyMinutes: number; summary: string };

/** Dates with nothing planned, both included. */
export type PlanBreak = { name: string; from: string; to: string };

/** One of the twelve short exercises written by hand, with no AI, until it is easy. */
export type Exercise = {
  id: string;
  n: number;
  title: string;
  /** The study day it starts. */
  startDay: number;
  targetMinutes: number;
  /** The file to write, inside src/practice. */
  file: string;
  language: 'js' | 'html' | 'ts' | 'tsx';
  spec: string;
  csharp?: string;
  /** Code the exercise starts from, when it is not an empty file. */
  given?: { file: string; code: string };
  solution: string;
  /** How to check it before test files are used, Markdown. */
  check?: string;
  /** The Vitest file. For exercise 12 the solution is itself the test, so there is none. */
  test?: { file: string; code: string };
  /** Names that need `export` in front once the test file is used. Left out when the solution already has it. */
  exports?: string[];
  /**
   * Mistakes that look right. Each is the solution with `from` replaced by `to`, and fails the test.
   * For exercise 12 it is the given component that changes, and the learner's test must catch it.
   */
  wrong: { from: string; to: string; why: string }[];
};

/** Code to predict before running it. `output` is what it really prints or shows, one entry per line. */
export type Prediction = {
  id: string;
  title: string;
  language: 'js' | 'tsx' | 'css';
  code: string;
  ask: string;
  output: string[];
  /** One reason per line of output. */
  why: string[];
  /** For tsx: how many times the only button is clicked, and whether the lines are logged or on the page. */
  clicks?: number;
  shown?: 'log' | 'page';
};

/** Bug types, so a missed one can come back on a catch-up day. */
export type BugKind =
  | 'Wrong boundary' | 'Changed the original' | 'Result thrown away' | 'Returns too early' | 'Loop runs too far'
  | 'Missing await' | 'Failure not handled' | 'Not reachable by label' | 'Button does not submit' | 'Page reloads' 
  | 'Type check switched off' | 'Unchecked claim about a type' | 'Wrong key' | 'Zero shown on the page'
  | 'Copied state' | 'Old state value' | 'Missing dependency' | 'No cleanup' | 'Late reply wins' | 'Wrong rule';

export type PlantedBug = {
  id: string;
  kind: BugKind;
  /** Line numbers in `code`, 1-based. */
  lines: number[];
  what: string;
  /** What a user or a teammate would notice. */
  effect: string;
  fix: string;
};

export type ReviewRound = {
  id: string;
  title: string;
  /** The study day it is scheduled on. */
  day: number;
  language: 'js' | 'html' | 'ts' | 'tsx';
  /** What the agent was asked to do. */
  request: string;
  code: string;
  bugs: PlantedBug[];
  /** Things that look wrong and are not, to settle false alarms. */
  fine: string[];
  /** The repaired code. */
  fixed: string;
};

export type CheckpointItem = { id: string; title: string; how: string; pass: string; requires: ConceptId[] };
export type Checkpoint = {
  id: string;
  title: string;
  day: number;
  summary: string;
  items: CheckpointItem[];
  /** A question about time, not skill. It changes the pace and does not count toward the decision. */
  load?: { item: CheckpointItem; ifNot: string };
  /** What each number of passed items means, best first. */
  decisions: { atLeast: number; text: string }[];
};

export type Prompt = { id: string; title: string; tool: 'Claude Code' | 'Gemini'; when: string; text: string };
