import type { CertificationTrack } from './types';

export type DailyKind = 'learn' | 'mock' | 'review' | 'ongoing';
export type DailySession = {
  id: string;
  kind: DailyKind;
  title: string;
  objective: string;
  minutes: number;
  lessonIds: string[];
  topicIds: string[];
  questions: string[];
  example: string;
  resources: string[];
  legacyDay?: number;
};

function groups<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

/** Stable day IDs permit curriculum copy and ordering to change without losing progress. */
export function buildDailyCurriculum(track: CertificationTrack): DailySession[] {
  const learning = track.chapters.flatMap(chapter => {
    const plan = track.roadmap.find(day => day.course.includes(chapter.id));
    const parts = groups(chapter.lessons, 3);
    return parts.map((lessons, index): DailySession => {
      const id = `${chapter.id}-${index + 1}`;
      const topics = track.dailyTopics[id] ?? plan?.topics ?? [];
      const references = topics.map(topic => track.lessons.find(item => item.id === topic)).filter(item => item !== undefined);
      const reference = references[0];
      const picked = track.dailyQuestions[id] ?? [];
      const example = reference?.example ?? `${lessons[0].gist} ${lessons[0].exam}`;
      return {
        id,
        kind: 'learn',
        title: parts.length === 1 ? chapter.title : `${chapter.title} · ${index + 1} of ${parts.length}`,
        objective: chapter.summary.length >= 20 ? chapter.summary : `${chapter.title}: ${chapter.summary}`,
        minutes: 75,
        lessonIds: lessons.map(lesson => lesson.id),
        topicIds: topics,
        questions: picked,
        example,
        resources: (plan?.refs ?? []).filter(key => Boolean(track.sources[key])),
        legacyDay: plan?.day,
      };
    });
  });
  return [
    ...learning,
    { id: 'full-mock', kind: 'mock', title: 'Full skill check', objective: 'Apply your knowledge across all domains under the full exam timer.', minutes: track.minutes, lessonIds: [], topicIds: [], questions: [], example: '', resources: [] },
    { id: 'mock-review', kind: 'review', title: 'Review and repair', objective: 'Turn mistakes and uncertain answers into clear decision rules.', minutes: 75, lessonIds: [], topicIds: [], questions: [], example: '', resources: [] },
    { id: 'ongoing-practice', kind: 'ongoing', title: 'Keep getting better', objective: 'Revisit weak and older concepts, then try a new scenario.', minutes: 75, lessonIds: [], topicIds: [], questions: [], example: '', resources: [] },
  ];
}
