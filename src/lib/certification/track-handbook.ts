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
    `Based on [the selected video course](${track.courseVideo}). The lessons below are original text summaries, with current AWS documentation as the authority when the video differs. Video and outside reading are optional depth.`,
    '## Get better every day',
    'Open Today in the app to continue from the next unfinished day, with no calendar deadline. Start with ungraded questions, learn each idea with an example and a decision, complete a design exercise, then pass the short end check. Earlier weak concepts return in later warm-ups. Every required activity lives on the day page; the app saves each step. Most sessions are planned for about 75 minutes, and you may finish sooner when you can explain the decisions.',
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
    for (const [lessonIndex, id] of day.lessonIds.entries()) {
      const lesson = track.courseLessonById[id];
      lines.push(`#### ${lesson.title}`, lesson.gist);
      if (lesson.guide.length) lines.push(`Exam task mapping: ${lesson.guide.join(', ')}.`);
      if (lesson.flow) lines.push(lesson.flow.join(' → '));
      if (lesson.points) lines.push(lesson.points.map(p => `- ${p}`).join('\n'));
      if (lesson.table) lines.push(lesson.table.map(([term, meaning]) => `- **${term}:** ${meaning}`).join('\n'));
      if (lesson.update) lines.push(`**Since the video:** ${lesson.update}`);
      const example = track.lessons.find(item => item.id === day.topicIds[Math.min(lessonIndex, day.topicIds.length - 1)])?.example ?? day.example;
      lines.push(`**Worked example:** ${example}`, `**Decision rule:** ${lesson.exam}`, `**Quick check:** ${lesson.check.q}`,
        lesson.check.options.map((o, i) => `${i + 1}. ${o}`).join('\n'),
        `**Answer: ${lesson.check.answer + 1}.** ${lesson.check.why}`);
      if (lesson.refs) lines.push(lesson.refs.map(ref).join(' · '));
    }
    lines.push('**Design exercise and end check:** Open this day in the app for feedback, hints, and optional AI coaching. All core checks must be correct; retries are unlimited.');
    if (day.resources.length) lines.push(`**Optional references:** ${day.resources.map(ref).join(' · ')}`);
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
    'Coverage counts distinct reviewed answers. Mastery means two consecutive correct attempts in separate sessions, resetting on a miss. Neither is an exam-pass prediction.',
    '## Sources and further practice',
    ...track.resources.map(r => `### ${track.sources[r.key].title}\n\n${ref(r.key)}\n\n${r.access}. ${r.note}`),
    '## Source index',
    ...Object.values(track.sources).map(source => `- [${source.title}](${source.url})`),
  );
  return lines.filter(Boolean).join('\n\n') + '\n';
}
