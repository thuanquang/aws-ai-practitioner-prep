import type { CertificationTrack } from './types';
import { buildDailyCurriculum } from './daily';

/** A portable, source-linked copy of the same lessons shown in the app. */
export function trackHandbookMarkdown(track: CertificationTrack): string {
  const days = buildDailyCurriculum(track);
  const ref = (key: string) => {
    const source = track.sources[key];
    return source ? `[${source.title}](${source.url})` : '';
  };
  const lines = [
    `# ${track.title} (${track.code}) — Guided study companion`,
    `Sources checked: ${track.checked}. Independent preparation material; not affiliated with AWS.`,
    `Based on [the selected video course](${track.courseVideo}). The lessons below are original explanations with worked examples, with AWS documentation as the authority when the video differs. Video and outside reading are optional depth.`,
    '## Get better every day',
    'Open Today in the app to continue from the next unfinished session, with no calendar deadline. Each learning or application session targets 75 minutes including recall, teaching, worked decisions, changed scenarios, every assigned approved bank item and reflection. Dense topics continue in distinct application sessions. Individual pace and repairs may require another sitting; progress saves at each step.',
    `The full skill check is a ${track.minutes}-minute exception. Review it in a later session, then continue with daily practice that mixes weak, older and new scenarios. Raw scores and repeated questions do not predict an AWS scaled result.`,
    '## Exam essentials', ...track.examNotes,
    '## Blueprint', '| Domain | Weight | Questions in this app’s 65-item mock |', '| --- | ---: | ---: |',
    ...track.domains.map(d => `| ${d.name} | ${d.weight}% | ${d.mock} |`),
    'Mock allocations approximate the scored-content weights. All practice items are graded; this does not reproduce AWS scaled scoring or identify unscored exam questions.',
    '## Guided learning days',
  ];
  for (const [index, day] of days.entries()) {
    lines.push(`### Day ${index + 1}: ${day.title}`, day.objective);
    if (day.kind !== 'learn') {
      lines.push(day.kind === 'mock' ? `${track.minutes} minutes in the app. Review the result later.` : day.kind === 'ongoing' ? 'Return whenever you want another mixed practice session.' : 'Review missed and uncertain items, then try a targeted practice session.');
      continue;
    }
    lines.push(`Suggested session: ${day.minutes} minutes. Start with two ungraded questions; a prior weak topic may add one more. Complete the in-app decisions and end check to finish.`);
    if(day.pacing) lines.push('**75-minute allocation:** '+Object.entries(day.pacing).map(([part,minutes])=>`${part}: ${minutes} min`).join(' · '));
    for (const id of day.lessonIds) {
      const lesson = track.courseLessonById[id];
      lines.push(`#### ${lesson.title}`);
      if (lesson.guide.length) lines.push(`Exam task mapping: ${lesson.guide.join(', ')}.`);
      const tutorial = lesson.tutorial;
      if (tutorial) {
        lines.push('**The problem to solve**', tutorial.scenario);
        for (const section of tutorial.sections) lines.push(`##### ${section.title}`, ...section.paragraphs);
        lines.push(`##### Worked example: ${tutorial.example.title}`,
          tutorial.example.steps.map((step, index) => `${index + 1}. ${step}`).join('\n'),
          `**What happens and why:** ${tutorial.example.result}`,
          `**Check your intuition:** ${tutorial.misconception.claim}`, tutorial.misconception.correction,
          '**Take it with you**', tutorial.recap.map(point => `- ${point}`).join('\n'),
          '**Optional sources:** ' + tutorial.sources.map(source => `[${source.title}](${source.url})`).join(' · '));
      }
      lines.push(`**Quick check:** ${lesson.check.q}`,
        lesson.check.options.map((o, i) => `${i + 1}. ${o}`).join('\n'),
        `**Hint:** ${lesson.check.hint ?? 'Trace what happens under each option.'}`,
        `**Answer: ${lesson.check.answer + 1}.** ${lesson.check.why}`);
      if (lesson.refs) lines.push(lesson.refs.map(ref).join(' · '));
    }
    lines.push('**Design exercise and end check:** Open this day in the app for feedback, hints, and optional AI coaching. All core checks must be correct; retries are unlimited.');
    for (const [index, id] of day.questions.entries()) {
      const question = track.questionById[id];
      lines.push(`##### ${index === 0 ? 'Design exercise' : `End check ${index}`}`, question.prompt,
        question.options.map((option, i) => `${i + 1}. ${option}`).join('\n'),
        `**Hint:** ${question.hint ?? 'Trace the requirements.'}`,
        `**Answer: ${question.correct.map(answer => answer + 1).join(', ')}.** ${question.explanation}`);
    }
    if (day.resources.length) lines.push(`**Optional references:** ${day.resources.map(ref).join(' · ')}`);
    lines.push(`**Day bank quiz:** Complete all ${day.bankQuestions?.length ?? 0} approved questions explicitly assigned to this decision, plus this day's lesson checks. Each bank entry has one primary teaching assignment with exact preparation sections. Work in untimed batches of up to 20. Missed and skipped questions remain until passed. Historical completions stay in the archive; only identical question versions carry answer credit into revised sessions.`);
  }
  lines.push(`## Previous ${track.roadmap.length}-day schedule · optional archive`,
    'This calendar schedule is kept for reference and for earlier completion marks. Today in the app is the current progress-based learning flow.',
    ...track.roadmap.map(day => `### Previous day ${day.day}: ${day.title}\n\n${day.tasks.map(t => `- ${t}`).join('\n')}\n\n${day.refs.map(ref).join(' · ')}`));
  lines.push('## Reference and common traps');
  for (const lesson of track.lessons) {
    lines.push(`### ${lesson.title}`, ...lesson.body, `**Example:** ${lesson.example}`, `**Watch for:** ${lesson.trap}`, lesson.refs.map(ref).join(' · '));
  }
  lines.push('## Practice and readiness',
    `${track.questions.length} questions available in the app. ${track.notice}`,
    'Use the in-app guided days, targeted practice and full timed check to explain the decisive requirement and why each distractor fails. Revisit missed and bookmarked items. Repeated questions inflate familiarity, so use the previously attempted count and raw scores as learning evidence rather than a pass prediction.',
    `Use ${track.minutes} minutes for standard timing. Only use the additional 30-minute setting if that accommodation has been approved for your real appointment. Blank and incomplete answers score zero in this app. Raw percentages are not AWS scaled scores.`,
    'Coverage counts distinct reviewed answers. Repeated success means two consecutive correct attempts in separate sessions, resetting on a miss. Independent evidence separately tracks first unaided answers, domain sample sizes, delayed recall, mixed scenarios, two timed mocks, and review of every wrong, skipped or flagged answer. Familiar-bank scores do not predict an exam pass.',
    '## Sources and further practice',
    ...track.resources.map(r => `### ${track.sources[r.key].title}\n\n${ref(r.key)}\n\n${r.access}. ${r.note}`),
    '## Source index',
    ...Object.values(track.sources).map(source => `- [${source.title}](${source.url})`),
  );
  return lines.filter(Boolean).join('\n\n') + '\n';
}
