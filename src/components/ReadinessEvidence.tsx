'use client';
import type { Progress } from '@/lib/certification/state';
import type { CertificationTrack } from '@/lib/certification/types';
import { readinessReport } from '@/lib/certification/assessment';

export default function ReadinessEvidence({ track, progress }: { track: CertificationTrack; progress: Progress }) {
  const report = readinessReport(progress, track.state.bankQuestions('all').filter(question => question.source !== 'guided-lesson'), track.domains);
  return <section aria-label="Independent learning evidence">
    <h2>Independent learning evidence</h2>
    <p>{report.caveat}</p>
    <ul>{report.domains.map(domain => <li key={domain.id}>
      <strong>{track.domains.find(item => item.id === domain.id)?.name}:</strong>{' '}
      {domain.firstAttempt.total ? `${domain.firstAttempt.correct}/${domain.firstAttempt.total} first unaided answers correct (${domain.firstAttempt.percent}%)` : 'No first unaided answers yet'}
      {domain.uncertain ? ' · small sample; more evidence needed' : ''} · {domain.delayedRecall} concepts recalled correctly after a delay.
    </li>)}</ul>
    <p>Mixed checkpoints: {report.mixedAssessments.length ? report.mixedAssessments.map(run => `${run.percent}% (${run.seenBefore}/${run.total} previously seen)`).join('; ') : 'No complete independent checkpoint yet.'}</p>
    <p>Complete timed mocks: {report.validTimedMocks}. Unfinished or aided runs remain in history. Late answers do not qualify; a deferred automatic submission counts only when every answer has verified timing within the enforced deadline.</p>
    <ul>{report.mocks.map(run => <li key={run.id}>{run.mockId === 'mock-a' ? 'Mock A' : run.mockId === 'mock-b' ? 'Mock B' : 'Additional mock'}: {run.percent}% · {run.seenBefore}/65 previously seen · {run.repeatedFromMocks} repeated from earlier mocks · {run.reviewComplete ? 'all mistakes reviewed' : 'review remains'}.</li>)}</ul>
    <details><summary>What the study targets mean</summary><p>These are conservative practice targets, not calibrated exam cutoffs: at least 10 first unaided answers per domain with 85% correct, delayed recall in every domain, a complete mixed checkpoint at 85%, and both timed mocks at 85% with all mistakes reviewed. Changed scenarios and explanations in your own words still matter when questions are familiar.</p>
      <p>{report.studyTargetMet ? 'The recorded practice targets are met. Check transfer to unfamiliar scenarios before deciding to book.' : 'The recorded practice targets are not yet all met. Use the missing evidence to choose your next practice.'}</p></details>
  </section>;
}
