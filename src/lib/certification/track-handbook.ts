import type { CertificationTrack } from './types';

/** A portable, source-linked copy of the same lessons shown in the app. */
export function trackHandbookMarkdown(track: CertificationTrack): string {
  const ref = (key: string) => {
    const source = track.sources[key];
    return source ? `[${source.title}](${source.url})` : '';
  };
  const lines = [
    `# ${track.title} (${track.code}) — Study companion`,
    `Sources checked: ${track.checked}. Independent preparation material; not affiliated with AWS.`,
    `Based on [the selected video course](${track.courseVideo}). The lessons below are original summaries, with current AWS documentation as the authority when the video differs.`,
    '## Exam essentials', ...track.examNotes,
    '## Blueprint', '| Domain | Weight | Questions in this app’s 65-item mock |', '| --- | ---: | ---: |',
    ...track.domains.map(d => `| ${d.name} | ${d.weight}% | ${d.mock} |`),
    'Mock allocations approximate the scored-content weights. All practice items are graded; this does not reproduce AWS scaled scoring or identify unscored exam questions.',
    `## ${track.roadmap.length}-day study plan`,
    'Treat each day as a study session. Extend the schedule for additional video viewing and hands-on practice. Finishing the checklist is not evidence of exam readiness.',
    ...track.roadmap.map(day => `### Day ${day.day}: ${day.title}\n\nSuggested focused study: ${day.minutes} minutes.\n\n${day.tasks.map(t => `- ${t}`).join('\n')}\n\nBefore moving on: ${day.check}\n\n${day.refs.map(ref).join(' · ')}`),
    '## Course companion',
  ];
  for (const chapter of track.chapters) {
    lines.push(`### ${chapter.title}`, chapter.summary);
    if (chapter.videoUrl || chapter.videoStart !== undefined)
      lines.push(`[Watch this section](${chapter.videoUrl ?? `${track.courseVideo}&t=${chapter.videoStart}s`})`);
    for (const item of chapter.lessons) {
      const lesson = track.courseLessonById[item.id];
      lines.push(`#### ${lesson.title}`, lesson.gist);
      if (lesson.guide.length) lines.push(`Exam task mapping: ${lesson.guide.join(', ')}.`);
      if (lesson.flow) lines.push(lesson.flow.join(' → '));
      if (lesson.points) lines.push(lesson.points.map(p => `- ${p}`).join('\n'));
      if (lesson.table) lines.push(lesson.table.map(([term, meaning]) => `- **${term}:** ${meaning}`).join('\n'));
      if (lesson.update) lines.push(`**Since the video:** ${lesson.update}`);
      lines.push(`**Exam reasoning:** ${lesson.exam}`, `**Quick check:** ${lesson.check.q}`,
        lesson.check.options.map((o, i) => `${i + 1}. ${o}`).join('\n'),
        `**Answer: ${lesson.check.answer + 1}.** ${lesson.check.why}`);
      if (lesson.refs) lines.push(lesson.refs.map(ref).join(' · '));
    }
  }
  lines.push('## Reference and common traps');
  for (const lesson of track.lessons) {
    lines.push(`### ${lesson.title}`, ...lesson.body, `**Example:** ${lesson.example}`, `**Watch for:** ${lesson.trap}`, lesson.refs.map(ref).join(' · '));
  }
  lines.push('## Practice and readiness',
    `${track.questions.length} questions available in the app. ${track.notice}`,
    'Use guided practice to explain the decisive requirement and why each distractor fails. Revisit missed and bookmarked items, then take a fresh timed mock. Repeated questions inflate familiarity; use the previously attempted count and save an independent official practice set for a final check.',
    `Use ${track.minutes} minutes for standard timing. Only use the additional 30-minute setting if that accommodation has been approved for your real appointment. Blank and incomplete answers score zero in this app. Raw percentages are not AWS scaled scores.`,
    'Coverage counts distinct reviewed answers. Mastery means two consecutive correct attempts in separate sessions, resetting on a miss. Neither is an exam-pass prediction.',
    '## Sources and further practice',
    ...track.resources.map(r => `### ${track.sources[r.key].title}\n\n${ref(r.key)}\n\n${r.access}. ${r.note}`),
    '## Source index',
    ...Object.values(track.sources).map(source => `- [${source.title}](${source.url})`),
  );
  return lines.filter(Boolean).join('\n\n') + '\n';
}
