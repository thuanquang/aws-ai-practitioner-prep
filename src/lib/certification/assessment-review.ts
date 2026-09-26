import type { Progress, Run } from './state';
import type { DailySession } from './daily';
import type { CertificationTrack } from './types';
import { assessmentMatchesReview, exemptMockReviewItems, mockReviewComplete, startMockReview } from './assessment';
import { saveDailyRun } from './daily-progress';

/** Review is tied to the assessment's stable identity, never just the latest mock. */
export function assessmentForReview(day: DailySession, progress: Progress): Run | undefined {
  const runs = progress.history.filter(run => assessmentMatchesReview(run, day));
  const pending = runs.filter(run => !mockReviewComplete(progress, run.id));
  // Repeating a mock must not hide an earlier unfinished queue.
  return pending.sort((a,b) => a.finishedAt! - b.finishedAt!)[0] ?? runs[0];
}

export function prepareAssessmentReview(progress: Progress, run: Run, track: CertificationTrack): Progress {
  let next = startMockReview(progress, run, track.questionById);
  const queue = next.mockReviews?.[run.id];
  if (!queue) return next;
  const exemptions = queue.questionIds.flatMap(questionId => {
    const placement = track.curriculum?.placements.find(item => item.id === questionId);
    if (!placement || !['corrected', 'quarantined', 'out-of-scope'].includes(placement.status)) return [];
    return [{ questionId, reason: `${placement.status === 'corrected' ? `Historical version replaced by ${placement.id}@${placement.version}` : placement.status}: ${placement.rationale}` }];
  });
  if (exemptions.length) next = exemptMockReviewItems(next, run.id, exemptions);
  if (!mockReviewComplete(next, run.id)) {
    const daily = {...next.daily};
    for (const day of track.curriculumDays ?? []) {
      if (assessmentMatchesReview(run, day) && daily[day.id]?.completedAt) daily[day.id] = {...daily[day.id], completedAt: null};
    }
    next = {...next, daily};
  }
  return next;
}

export function completeAssessmentReview(progress: Progress, day: DailySession, run: Run): Progress {
  const next = saveDailyRun(progress, day.id, null);
  const allRepaired = [run, ...next.history.filter(item => assessmentMatchesReview(item, day))]
    .every(item => mockReviewComplete(next, item.id));
  return { ...next, daily: { ...next.daily, [day.id]: { ...next.daily[day.id],
    completedAt: allRepaired ? next.daily[day.id].completedAt ?? Date.now() : null,
  } } };
}
