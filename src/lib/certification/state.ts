import { z } from "zod";
import { expandProgress } from './progress-storage';
import { evidenceSchema, recallSchema, mockReviewSchema, recordQuestionEvidence, recordRecallResult } from "./assessment";
import { domains as defaultDomains } from "./content";
import { questions as defaultQuestions, isCorrect, type ExamQuestion } from "./questions";


export function createCertificationState(
  questions: ExamQuestion[],
  domains: readonly { id: number; weight: number; mock: number }[],
  planDays = 14,
  learningQuestions: ExamQuestion[] = [],
  options: { eligibleQuestionIds?: string[] } = {},
) {
  // Guided checks can be bookmarked and revisited without changing timed mocks.
  const allQuestions = [...questions, ...learningQuestions];
  const eligibleIds = options.eligibleQuestionIds ? new Set(options.eligibleQuestionIds) : null;
  const isEligible = (id: string) => !eligibleIds || eligibleIds.has(id) || learningIds.has(id);
  const learningIds = new Set(learningQuestions.map(question => question.id));
  const questionById: Record<string, ExamQuestion> = Object.fromEntries(allQuestions.map(q => [q.id, q]));
  const questionId = z.string().refine((id) => Boolean(questionById[id]));
  const numbers = z.array(z.number().int().min(-1).max(6)).max(7);
  const runSchema = z
    .object({
      id: z.string().uuid(),
      mode: z.enum(["practice", "mock"]),
      ids: z.array(questionId).min(1).max(100),
      answers: z.record(questionId, numbers),
      checked: z.array(questionId).max(100),
      flags: z.array(questionId).max(100),
      index: z.number().int().min(0).max(99),
      startedAt: z.number().min(0),
      endsAt: z.number().nullable(),
      finishedAt: z.number().nullable(),
      deadlineEnforced: z.boolean().optional(),
      answerTimes: z.record(questionId, z.number().nonnegative()).optional(),
      optionOrder: z.record(questionId, numbers),
      seenBefore: z.number().int().min(0).max(100),
      repeatedFromMocks: z.number().int().min(0).max(100).optional(),
      mockId: z.string().max(80).optional(),
      assessmentKind: z.enum(["mixed", "recall", "repair"]).optional(),
      aidedIds: z.array(questionId).optional(),
      questionSnapshots: z.record(questionId, z.object({
        id: z.string(), domain: z.number(), prompt: z.string(), options: z.array(z.string()),
        correct: numbers, explanation: z.string(), lesson: z.string(),
        kind: z.enum(["single", "multiple", "ordering", "matching"]), source: z.string(),
        conceptId: z.string().optional(), pairs: z.array(z.string()).optional(), shuffleOptions: z.boolean().optional(),
        sourceId: z.string().optional(), sourceUrl: z.string().optional(), rationales: z.array(z.string()).optional(),
        difficulty: z.string().optional(), task: z.string().optional(), hint: z.string().optional(),
        retryId: z.string().optional(), retryFor: z.string().optional(),
      })).optional(),
    })
    .superRefine((run, ctx) => {
      if (new Set(run.ids).size !== run.ids.length || run.index >= run.ids.length)
        ctx.addIssue({ code: "custom", message: "Invalid questions" });
      for (const id of run.ids) {
        const order = run.optionOrder[id];
        const len = (run.questionSnapshots?.[id] ?? questionById[id]).options.length;
        if (
          !order ||
          order.length !== len ||
          new Set(order).size !== len ||
          order.some((n) => n < 0 || n >= len)
        )
          ctx.addIssue({ code: "custom", message: "Invalid options" });
      }
      if (
        [...Object.keys(run.answers), ...run.checked, ...run.flags].some(
          (id) => !run.ids.includes(id),
        )
      )
        ctx.addIssue({ code: "custom", message: "Unknown session question" });
      for (const [id, answer] of Object.entries(run.answers))
        if (answer.some((n) => n >= (run.questionSnapshots?.[id] ?? questionById[id]).options.length))
          ctx.addIssue({ code: "custom", message: "Invalid answer" });
    });
  const chatMessageSchema = z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().min(1).max(6000),
  });
  type ChatMessage = z.infer<typeof chatMessageSchema>;
  const recordSchema = z.object({
    attempts: z.number().int().nonnegative(),
    correct: z.number().int().nonnegative(),
    streak: z.number().int().nonnegative(),
    lastCorrect: z.boolean(),
    lastAt: z.number().nonnegative(),
    lastRunId: z.string(),
    bookmarked: z.boolean(),
    note: z.string().max(2400),
  });
  type QuestionRecord = z.infer<typeof recordSchema>;
  const emptyRecord = (): QuestionRecord => ({
    attempts: 0,
    correct: 0,
    streak: 0,
    lastCorrect: false,
    lastAt: 0,
    lastRunId: "",
    bookmarked: false,
    note: "",
  });
  const dailyRecordSchema = z.object({
    step: z.number().int().min(0).max(100),
    runId: z.string().uuid().nullable().default(null),
    warmupAnswers: z.record(questionId, numbers),
    warmupRecallId: questionId.nullable().optional(),
    decisions: z.record(z.string().max(80), z.boolean()),
    quizAttempts: z.record(questionId, z.number().int().min(0).max(1000)),
    quizPassed: z.array(questionId).max(100),
    bankPassed: z.array(questionId).max(allQuestions.length).optional(),
    bankAttempted: z.array(questionId).max(allQuestions.length).optional(),
    bankLastRunId: z.string().uuid().optional(),
    completedAt: z.number().nonnegative().nullable(),
    contentVersion: z.string().optional(),
    historicalCompletedAt: z.number().nonnegative().nullable().optional(),
    reasoningNote: z.string().max(4000).optional(),
  });
  const progressSchema = z.preprocess(expandProgress, z.object({
    curriculumVersion: z.string().optional(),
    evidence: z.record(z.string(), evidenceSchema).optional(),
    recall: z.record(z.string(), recallSchema).optional(),
    mockReviews: z.record(z.string(), mockReviewSchema).optional(),
    active: runSchema.nullable(),
    history: z.array(runSchema),
    chats: z.record(questionId, z.array(chatMessageSchema).max(16)),
    records: z.record(questionId, recordSchema),
    days: z.array(z.number().int().min(1).max(planDays)).max(planDays),
    course: z.record(z.string().max(160), z.number().int().min(0).max(6)).default({}),
    daily: z.record(z.string().max(80), dailyRecordSchema).default({}),
    startedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }));
  type Run = z.infer<typeof runSchema>;
  type Progress = z.infer<typeof progressSchema>;
  const emptyProgress = (): Progress => ({
    active: null,
    history: [],
    chats: {},
    records: {},
    days: [],
    course: {},
    daily: {},
    startedOn: new Date().toLocaleDateString("en-CA"),
  });
  function shuffle<T>(values: readonly T[]): T[] {
    const a = [...values];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function attemptedIds(p: Progress) {
    return new Set(
      Object.entries(p.records)
        .filter(([, r]) => r.attempts > 0)
        .map(([id]) => id),
    );
  }
  function weakIds(p: Progress) {
    return Object.entries(p.records)
      .filter(([, r]) => r.attempts > 0 && !r.lastCorrect)
      .map(([id]) => id);
  }
  function recordResponses(
    p: Progress,
    run: Run,
    ids: string[],
    at = Date.now(),
  ): Progress {
    const records = { ...p.records };
    let updated = p;
    for (const id of ids) {
      const answer = run.answers[id];
      if (!answer?.some((n) => n >= 0)) continue;
      const old = records[id] ?? emptyRecord();
      if (old.lastRunId === run.id) continue;
      const question = run.questionSnapshots?.[id] ?? questionById[id];
      const ok = isCorrect(question, answer);
      updated = recordQuestionEvidence(updated, id, ok, {at, aided: run.aidedIds?.includes(id), runId:run.id});
      updated = recordRecallResult(updated, id, ok, {at, aided:run.aidedIds?.includes(id), conceptId:question.conceptId});
      records[id] = {
        ...old,
        attempts: old.attempts + 1,
        correct: old.correct + (ok ? 1 : 0),
        streak: ok ? old.streak + 1 : 0,
        lastCorrect: ok,
        lastAt: at,
        lastRunId: run.id,
      };
    }
    return { ...updated, records };
  }
  function bankQuestions(source: string) {
    return allQuestions.filter(
      (q) =>
        isEligible(q.id) && ((source === "all" && q.source !== 'guided-lesson') ||
        q.source === source),
    );
  }
  function selectQuestions(p: Progress, source: string, filter: string) {
    const seen = attemptedIds(p),
      weak = new Set(weakIds(p));
    return bankQuestions(source).filter(
      (q) =>
        filter === "all" ||
        (filter === "unseen" && !seen.has(q.id)) ||
        (filter === "missed" && weak.has(q.id)) ||
        (filter === "saved" && p.records[q.id]?.bookmarked) ||
        String(q.domain) === filter,
    );
  }
  function progressFor(p: Progress, source = "all", domain?: number) {
    const bank = bankQuestions(source).filter(
      (q) => !domain || q.domain === domain,
    );
    const r = bank.map((q) => p.records[q.id]).filter(Boolean);
    const attempted = r.filter((q) => q.attempts > 0).length;
    const mastered = r.filter((q) => q.streak >= 2).length;
    const attempts = r.reduce((n, q) => n + q.attempts, 0),
      correct = r.reduce((n, q) => n + q.correct, 0);
    return {
      total: bank.length,
      attempted,
      mastered,
      attempts,
      correct,
      accuracy: attempts ? Math.round((correct / attempts) * 100) : null,
    };
  }
  function makeRun(
    p: Progress,
    mode: "practice" | "mock",
    filter: string,
    count: number,
    minutes: number,
    source = "all",
    balance: "weighted" | "equal" = "weighted",
  ): Run {
    const pool = bankQuestions(source).filter(question => mode !== 'mock' || !learningIds.has(question.id));
    const seen = attemptedIds(p);
    const usedInMocks = new Set(p.history.filter(run => run.mode === 'mock').flatMap(run => run.ids));
    const priority = (ids: string[]) => [
      ...shuffle(ids.filter((id) => (mode !== 'mock' || !usedInMocks.has(id)) && !seen.has(id))),
      ...shuffle(ids.filter((id) => (mode !== 'mock' || !usedInMocks.has(id)) && seen.has(id))),
      ...(mode === 'mock' ? shuffle(ids.filter(id => usedInMocks.has(id))) : []),
    ];
    let ids: string[];
    if (mode === "mock") {
      if (domains.some(d => pool.filter(q => q.domain === d.id).length < d.mock))
        throw new Error("Not enough questions in this source for a full weighted mock. Choose all questions.");
      ids = domains.flatMap((d) =>
        priority(pool.filter((q) => q.domain === d.id).map((q) => q.id)).slice(
          0,
          d.mock,
        ),
      );
      for (const kind of [
        "single",
        "multiple",
        "ordering",
        "matching",
      ] as const) {
        if (ids.some((id) => questionById[id].kind === kind)) continue;
        const add = priority(
          pool.filter((q) => q.kind === kind).map((q) => q.id),
        )[0];
        if (!add) continue;
        const replace = ids.findIndex(
          (id) =>
            questionById[id].domain === questionById[add].domain &&
            ids.filter(
              (other) => questionById[other].kind === questionById[id].kind,
            ).length > 1,
        );
        if (replace >= 0) ids[replace] = add;
      }
      ids = shuffle(ids);
    } else {
      const eligible = selectQuestions(p, source, filter);
      if (filter === "all" && count >= domains.length) {
        const buckets = domains.map((d) => ({
          domain: d.id,
          target: balance === "equal" ? count / domains.length : (count * d.weight) / 100,
          ids: priority(
            eligible.filter((q) => q.domain === d.id).map((q) => q.id),
          ),
        }));
        const quotas = buckets.map((b) =>
          Math.min(b.ids.length, Math.floor(b.target)),
        );
        let remaining = count - quotas.reduce((n, quota) => n + quota, 0);
        const remainderOrder = buckets
          .map((b, index) => ({ index, remainder: b.target % 1 }))
          .sort((a, b) => b.remainder - a.remainder);
        for (const { index } of remainderOrder) {
          if (remaining > 0 && quotas[index] < buckets[index].ids.length) {
            quotas[index]++;
            remaining--;
          }
        }
        const picked = buckets.flatMap((b, index) =>
          b.ids.slice(0, quotas[index]),
        );
        const left = priority(
          eligible.map((q) => q.id).filter((id) => !picked.includes(id)),
        );
        ids = shuffle([...picked, ...left.slice(0, count - picked.length)]);
      } else ids = priority(eligible.map((q) => q.id)).slice(0, count);
    }
    return {
      id: crypto.randomUUID(),
      mode,
      ids,
      answers: {},
      checked: [],
      flags: [],
      index: 0,
      startedAt: Date.now(),
      endsAt: mode === "mock" ? Date.now() + minutes * 60_000 : null,
      finishedAt: null,
      deadlineEnforced: mode === 'mock' ? true : undefined,
      answerTimes: {},
      optionOrder: Object.fromEntries(
        ids.map((id) => [
          id,
          questionById[id].shuffleOptions === false
            ? questionById[id].options.map((_, i) => i)
            : shuffle(questionById[id].options.map((_, i) => i)),
        ]),
      ),
      seenBefore: ids.filter((id) => seen.has(id)).length,
      repeatedFromMocks: mode === 'mock' ? ids.filter(id => usedInMocks.has(id)).length : 0,
      questionSnapshots: Object.fromEntries(ids.map(id => [id, structuredClone(questionById[id])])),
    };
  }
  function score(r: Run, domain?: number) {
    const ids = r.ids.filter(
      (id) => !domain || questionById[id].domain === domain,
    );
    const correct = ids.filter((id) =>
      isCorrect(r.questionSnapshots?.[id] ?? questionById[id], r.answers[id]),
    ).length;
    return {
      correct,
      total: ids.length,
      percent: ids.length ? Math.round((correct / ids.length) * 100) : 0,
    };
  }

  function makePracticeRunForIds(p: Progress, ids: string[]): Run {
    if (!ids.length || ids.length > 100 || new Set(ids).size !== ids.length || ids.some(id => !questionById[id]))
      throw new Error('Invalid daily practice questions');
    if (ids.some(id => !isEligible(id))) throw new Error('Question is not approved or eligible for new practice');
    const seen = attemptedIds(p);
    return {
      id: crypto.randomUUID(), mode: 'practice', ids, answers: {}, checked: [], flags: [], index: 0,
      startedAt: Date.now(), endsAt: null, finishedAt: null,
      optionOrder: Object.fromEntries(ids.map(id => [id, questionById[id].shuffleOptions === false
        ? questionById[id].options.map((_, index) => index)
        : shuffle(questionById[id].options.map((_, index) => index))])),
      seenBefore: ids.filter(id => seen.has(id)).length,
      questionSnapshots: Object.fromEntries(ids.map(id => [id, structuredClone(questionById[id])])),
    };
  }

  return { runSchema, chatMessageSchema, emptyRecord, progressSchema, emptyProgress, shuffle, attemptedIds, weakIds, recordResponses, bankQuestions, selectQuestions, progressFor, makeRun, makePracticeRunForIds, score };
}

export const { runSchema, chatMessageSchema, emptyRecord, progressSchema, emptyProgress, shuffle, attemptedIds, weakIds, recordResponses, bankQuestions, selectQuestions, progressFor, makeRun, score } = createCertificationState(defaultQuestions, defaultDomains);
export type Run = z.infer<typeof runSchema>;
export type Progress = z.infer<typeof progressSchema>;
export type QuestionRecord = ReturnType<typeof emptyRecord>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
