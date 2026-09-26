import type { CurriculumPackage, QuestionPlacement } from './curriculum-types';
import type { CertificationTrack, TrackCourseLesson } from './types';
import type { CourseChapter } from './course';
import type { ExamQuestion } from './questions';
import type { DailySession } from './daily';
import { createCertificationState } from './state';

export const placementQuestionId = (p: QuestionPlacement) => p.status === 'corrected' ? `${p.id}@${p.version}` : p.id;
export const approvedPlacement = (p: QuestionPlacement) =>
  (p.status === 'approved' || p.status === 'corrected') && p.placementReviewed && p.answerReviewed && p.teachingReviewed;

export function questionWorkload(question: ExamQuestion, placement?: QuestionPlacement): number {
  return placement?.estimatedMinutes ?? (question.kind === 'single' ? 2.5 : question.kind === 'multiple' ? 3.5 : 4);
}

/** A release ledger checks content obligations; it cannot perform the human editorial review itself. */
export function curriculumIssues(track: CertificationTrack, data: CurriculumPackage): string[] {
  const issues: string[] = [];
  const requiredTasks = track.id === 'saa'
    ? ['1.1','1.2','1.3','2.1','2.2','3.1','3.2','3.3','3.4','3.5','4.1','4.2','4.3','4.4']
    : ['1.1','1.2','1.3','2.1','2.2','2.3','3.1','3.2','3.3','3.4','4.1','4.2','5.1','5.2'];
  const bank = new Map([...track.questions.filter(q => q.source !== 'guided-lesson'), ...data.originals].map(q => [q.id, q]));
  const units = new Map(data.units.map((unit, index) => [unit.id, { unit, index }]));
  if (units.size !== data.units.length) issues.push('Duplicate unit identities');
  const placed = new Set<string>();
  for (const unit of data.units) {
    if (!unit.pacing || Object.values(unit.pacing).some(minutes => !Number.isFinite(minutes) || minutes < 0) || Object.values(unit.pacing).reduce((sum, minutes) => sum + minutes, 0) !== 75) issues.push(`Daily workload must total 75 minutes: ${unit.id}`);
    const requiredMinutes = data.placements.filter(p => p.primaryDayId === unit.id && approvedPlacement(p)).reduce((sum,p) => {
      const question = bank.get(p.id);
      return sum + (question ? questionWorkload({...question,...p.correction},p) : 0);
    },0);
    if (unit.pacing && requiredMinutes > unit.pacing.bank) issues.push(`Assigned bank exceeds 75-minute budget: ${unit.id} (${requiredMinutes} > ${unit.pacing.bank})`);
    if (!unit.editorialReviewed) issues.push(`Teaching review pending: ${unit.id}`);
    const prior = new Set(data.units.slice(0, units.get(unit.id)!.index).flatMap(u => u.concepts));
    for (const concept of unit.prerequisites) if (!prior.has(concept)) issues.push(`Untaught unit prerequisite ${concept}: ${unit.id}`);
    const sections = unit.tutorial.sections.map(s => s.id);
    if (sections.some(id => !id) || new Set(sections).size !== sections.length) issues.push(`Missing/duplicate section identities: ${unit.id}`);
  }
  for (const p of data.placements) {
    if (placed.has(p.id)) issues.push(`Duplicate placement: ${p.id}`);
    placed.add(p.id);
    if (!bank.has(p.id)) issues.push(`Unknown bank identity: ${p.id}`);
    if (p.status === 'pending') issues.push(`Pending question review: ${p.id}`);
    if (p.status === 'quarantined' || p.status === 'out-of-scope') {
      if (!p.rationale.trim() || !p.sources.length) issues.push(`Quarantine/exclusion needs reason and evidence: ${p.id}`);
      if (!p.answerReviewed || !p.placementReviewed) issues.push(`Quarantine/exclusion review incomplete: ${p.id}`);
      continue;
    }
    if (!p.answerReviewed) issues.push(`Answer review incomplete: ${p.id}`);
    if (!p.placementReviewed || !p.teachingReviewed) issues.push(`Placement/teaching review incomplete: ${p.id}`);
    if (!p.distractorDistinctions.trim()) issues.push(`Missing distractor distinctions: ${p.id}`);
    if (!p.sources.length) issues.push(`Missing source evidence: ${p.id}`);
    if (!p.testedConcepts.length) issues.push(`Missing tested concepts: ${p.id}`);
    if (p.status === 'corrected' && (!p.correction || p.version === 'v1')) issues.push(`Correction requires revised content/version: ${p.id}`);
    const original = bank.get(p.id);
    if (original) {
      const question = {...original, ...p.correction};
      if (!question.correct.length || question.correct.some(index => index < 0 || index >= question.options.length) || new Set(question.correct).size !== question.correct.length) issues.push(`Invalid reviewed answer key: ${p.id}`);
      if (question.kind === 'single' && question.correct.length !== 1) issues.push(`Single-answer question has multiple keys: ${p.id}`);
    }
    const owner = p.primaryDayId ? units.get(p.primaryDayId) : undefined;
    if (!owner) { issues.push(`Missing primary unit: ${p.id}`); continue; }
    const taught = new Set(data.units.slice(0, owner.index + 1).flatMap(u => u.concepts));
    for (const concept of [...p.testedConcepts, ...p.prerequisites]) if (!taught.has(concept)) issues.push(`Untaught question prerequisite ${concept}: ${p.id}`);
    if (!p.sections.length) issues.push(`Missing teaching sections: ${p.id}`);
    for (const ref of p.sections) {
      const target = units.get(ref.lessonId);
      if (!target || !target.unit.tutorial.sections.some(s => s.id === ref.sectionId)) issues.push(`Missing section ${ref.lessonId}/${ref.sectionId}: ${p.id}`);
      else if (target.index > owner.index) issues.push(`Teaching comes after assessment ${ref.lessonId}: ${p.id}`);
    }
  }
  for (const id of bank.keys()) if (!placed.has(id)) issues.push(`Missing disposition: ${id}`);
  for (const row of data.coverage) {
    if (!requiredTasks.includes(row.taskId)) issues.push(`Unknown official task: ${row.taskId}`);
    if (!row.reviewed || !row.unitIds.length || !row.questionIds.length) issues.push(`Unverified exam objective: ${row.taskId} ${row.objective}`);
    for (const id of row.unitIds) if (!units.has(id)) issues.push(`Unknown coverage unit: ${id}`);
    for (const id of row.questionIds) if (!data.placements.some(p => p.id === id && approvedPlacement(p))) issues.push(`Unapproved coverage question: ${id}`);
  }
  for (const task of requiredTasks) if (!data.coverage.some(row => row.taskId === task)) issues.push(`Official task missing from coverage: ${task}`);
  if (!data.coverage.length) issues.push('Official objective coverage ledger missing');
  return issues;
}

/** Retain historical question objects. Corrections must never change the key used by an old run. */
export function applyCurriculum(track: CertificationTrack, data: CurriculumPackage): CertificationTrack {
  const questionById = { ...track.questionById, ...Object.fromEntries(data.originals.map(q => [q.id, q])) };
  const placements = Object.fromEntries(data.placements.map(p => [placementQuestionId(p), p]));
  const eligible: ExamQuestion[] = [];
  for (const p of data.placements) {
    const original = questionById[p.id];
    if (!original || !approvedPlacement(p)) continue;
    const id = placementQuestionId(p);
    const question = { ...original, ...(p.status === 'corrected' ? p.correction : {}), id,
      conceptId: `${track.id}:${p.testedConcepts[0]}` };
    questionById[id] = question;
    eligible.push(question);
  }
  const chapters: CourseChapter[] = data.units.map(unit => ({
    id: unit.id, title: unit.title, domain: unit.domain, videoMinutes: 0, relevance: 'core', summary: unit.objective,
    lessons: [{ id: unit.id, title: unit.title, gist: unit.objective, exam: unit.tutorial.recap.join(' '),
      tutorial: unit.tutorial, check: unit.tutorial.check }],
  }));
  const courseLessons: TrackCourseLesson[] = chapters.map((chapter, index) => ({ ...chapter.lessons[0], chapter, guide: data.units[index].taskIds }));
  const learningQuestions: ExamQuestion[] = data.units.flatMap(unit => (['check', 'practice', 'transfer'] as const).map(kind => ({
    id: `${track.id}-${data.version}-${unit.id}-${kind}`, domain: unit.domain, lesson: unit.id, conceptId: unit.id,
    kind: 'single' as const, source: 'guided-lesson', prompt: unit.tutorial[kind].q,
    options: unit.tutorial[kind].options, correct: [unit.tutorial[kind].answer],
    explanation: unit.tutorial[kind].why, hint: unit.tutorial[kind].hint,
  })));
  for (const question of learningQuestions) questionById[question.id] = question;
  const days: DailySession[] = data.units.map(unit => {
    const bankQuestions = data.placements.filter(p => p.primaryDayId === unit.id && approvedPlacement(p)).map(placementQuestionId);
    const qid = (kind: string) => `${track.id}-${data.version}-${unit.id}-${kind}`;
    return {
      id: unit.id, kind: 'learn', title: unit.title, objective: unit.objective, revision: data.version,
      minutes: unit.pacing ? Object.values(unit.pacing).reduce((sum,minutes) => sum + minutes,0) : unit.teachingMinutes + bankQuestions.length * 2,
      teachingMinutes: unit.teachingMinutes, pacing: unit.pacing, sessionRole: unit.sessionRole,
      lessonIds: [unit.id], topicIds: unit.concepts, concepts: unit.concepts, prerequisites: unit.prerequisites,
      prerequisiteSummary: unit.prerequisiteSummary,
      contentReady: unit.editorialReviewed && !data.placements.some(p => p.primaryDayId === unit.id &&
        (p.status === 'pending' || ((p.status === 'approved' || p.status === 'corrected') && !approvedPlacement(p)))),
      questions: [qid('practice'), qid('transfer')], warmupQuestions: [qid('check'), qid('practice')],
      bankQuestions, example: unit.tutorial.example.result, resources: [],
    };
  });
  const assessment = (id: string, kind: DailySession['kind'], title: string, objective: string, mockId?: string): DailySession => ({
    id, kind, title, objective, mockId, revision: data.version, minutes: kind === 'mock' ? track.minutes : 75,
    lessonIds: [], topicIds: [], questions: [], example: '', resources: [],
  });
  days.push(
    assessment('mixed-checkpoint', 'mixed', 'Mixed reasoning checkpoint', 'Solve scenarios without topic labels, then use the results to choose repairs.'),
    assessment('checkpoint-repair', 'review', 'Repair and retrieve', 'Revisit uncertain decisions and use delayed recall to check what remains.'),
    assessment('mock-a', 'mock', 'Timed mock A', '65 domain-balanced questions. Repeated exposure is disclosed; this is practice evidence.', 'mock-a'),
    assessment('mock-review-a', 'review', 'Review every mistake from mock A', 'Repair all missed, incomplete and flagged questions across as many sittings as needed.', 'mock-a'),
    assessment('mock-b', 'mock', 'Timed mock B', 'Confirm progress after repairs. Prefer different questions and disclose any repeats.', 'mock-b'),
    assessment('mock-review-b', 'review', 'Review mock B and readiness evidence', 'Review all remaining mistakes and uncertainty, then inspect domain and delayed-recall evidence.', 'mock-b'),
    assessment('ongoing-practice', 'ongoing', 'Keep getting better', 'Rotate due concepts and different scenarios. Familiar-bank scores do not predict a pass.'),
  );
  const allQuestions = Object.values(questionById);
  return {
    ...track, curriculum: data, curriculumDays: days, placementByQuestionId: placements,
    dailyQuestions: Object.fromEntries(days.filter(day => day.kind === 'learn').map(day => [day.id, day.questions])),
    curriculumReleaseIssues: curriculumIssues(track, data), chapters, courseLessons,
    courseLessonById: { ...track.courseLessonById, ...Object.fromEntries(courseLessons.map(lesson => [lesson.id, lesson])) },
    questions: allQuestions, questionById, learningQuestions: [...(track.learningQuestions ?? []), ...learningQuestions],
    questionSources: { ...track.questionSources, ...Object.fromEntries(data.originals.map(q => [q.source,
      { name: 'Reviewed original transfer scenarios', url: track.path, license: 'Original content' }])) },
    state: createCertificationState(allQuestions.filter(q => q.source !== 'guided-lesson'), track.domains, track.roadmap.length,
      allQuestions.filter(q => q.source === 'guided-lesson'), { eligibleQuestionIds: eligible.map(q => q.id) }),
  };
}
