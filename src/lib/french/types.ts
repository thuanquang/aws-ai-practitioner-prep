import type { ConceptId } from './syllabus';

/**
 * The French A0 → B1 track. The app is a hub: most work happens on free external sites,
 * and in-app lessons fill the gaps those sites leave. See docs/plans/2026-12-02-french-b1-design.md.
 */

export type Skill = 'vocabulary' | 'pronunciation' | 'grammar' | 'listening' | 'reading' | 'speaking' | 'writing' | 'exam' | 'tools';

/** A free (or already owned) external resource. Tasks point at it by id and may add a deeper link. */
export type FrenchResource = {
  id: string;
  title: string;
  url: string;
  skill: Skill;
  /** CEFR levels it serves in this plan. */
  levels: ('A1' | 'A2' | 'B1')[];
  /** What is free, and any limit that matters, in one sentence. */
  cost: string;
  /** Why it is in the plan and how to use it, 1–2 sentences. */
  detail: string;
};

export type TaskKind = 'anki' | 'course' | 'sounds' | 'listen' | 'speak' | 'write' | 'lesson' | 'checkpoint' | 'mock' | 'admin' | 'review' | 'read';

export type FrenchTask = {
  /** Unique across the whole plan, e.g. "d03-course". A lesson task's id is the lesson id. */
  id: string;
  kind: TaskKind;
  /** Short imperative, Markdown inline. */
  title: string;
  minutes: number;
  /** Registry id of the external resource, when the task happens elsewhere. */
  resource?: string;
  /** A deeper link than the resource's entry page: the exact module, unit, episode or video. */
  url?: string;
  /** How to work through it, Markdown. */
  detail?: string;
  /** The upper bound: exactly which parts of the link to do, with counts, Markdown. */
  scope?: string;
  /** What on the page to leave alone today, and when it comes back, Markdown. */
  skip?: string;
  /** An observable stop condition, Markdown. Stop when it holds or when the minutes run out. */
  doneWhen: string;
  /** Concepts this task teaches (first time) or practices again (later times). */
  teaches?: ConceptId[];
  /** Concepts this task relies on. Each must be taught by an earlier task. */
  uses?: ConceptId[];
  /** In-app lesson for kind "lesson". */
  lessonId?: string;
  /** Can-do checkpoint for kind "checkpoint". */
  checkpointId?: string;
  /** Mock exam for kind "mock". */
  mockId?: string;
  /** The part of this page the task happens in, for a link to it. */
  section?: 'answers' | 'ear' | 'coach' | 'lessons';
};

export type PhaseId = 'trial' | 'a1' | 'a2' | 'b1';

/** One study day, one study week that will be refined into days later, or the catch-up day after every seven study days. */
export type PlanUnit = {
  /** "d01"…"d56" for days, "w09"…"w26" for weeks, "c01"…"c25" for catch-up days. */
  id: string;
  kind: 'day' | 'week' | 'catchup';
  phase: PhaseId;
  /**
   * First study day this unit covers (1-based), and how many days it takes (1 or 7). A catch-up day is
   * not a study day: its startDay is the study day it follows.
   */
  startDay: number;
  length: 1 | 7;
  /** One sentence: what this unit is for. */
  focus: string;
  tasks: FrenchTask[];
};

export type Phase = {
  id: PhaseId;
  title: string;
  level: 'A1' | 'A2' | 'B1';
  /** Planned study minutes per study day in this phase. */
  dailyMinutes: number;
  summary: string;
};

export type CanDoRating = 'no' | 'help' | 'yes';
/** `requires` lists what the plan must have taught before the checkpoint asks for it. */
export type CanDoStatement = { id: string; skill: Skill; text: string; requires?: ConceptId[] };
export type Checkpoint = { id: string; title: string; day: number; summary: string; statements: CanDoStatement[] };

export type MockDocument = { title: string; url: string };
export type MockExam = { id: string; title: string; level: 'A1' | 'A2' | 'B1'; summary: string; documents: MockDocument[] };

/** Dates with nothing planned, both included. */
export type PlanBreak = { name: string; from: string; to: string };

export type DelfSession = { exam: string; registrationOpens: string; registrationCloses: string; center: string };
