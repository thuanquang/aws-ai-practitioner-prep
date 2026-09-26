import type { CertificationTrack } from './types';
import type { DailyPacing } from './curriculum-types';

export type DailyKind = 'learn' | 'mixed' | 'mock' | 'review' | 'ongoing';
export type DailySession = {
  id: string;
  kind: DailyKind;
  title: string;
  objective: string;
  minutes: number;
  lessonIds: string[];
  topicIds: string[];
  questions: string[];
  bankQuestions?: string[];
  warmupQuestions?: string[];
  example: string;
  resources: string[];
  legacyDay?: number;
  revision?: string;
  concepts?: string[];
  prerequisites?: string[];
  prerequisiteSummary?: string;
  teachingMinutes?: number;
  contentReady?: boolean;
  mockId?: string;
  pacing?: DailyPacing;
  sessionRole?: 'teaching' | 'application';
};

export function dayDecisionKey(day: DailySession, lessonId: string) {
  return day.revision ? `${lessonId}:${day.revision}` : lessonId;
}

function groups<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

/** Stable day IDs permit curriculum copy and ordering to change without losing progress. */
export function buildDailyCurriculum(track: CertificationTrack): DailySession[] {
  if (track.curriculumDays) return track.curriculumDays;
  const learning = track.chapters.flatMap(chapter => {
    const plan = track.roadmap.find(day => day.course.includes(chapter.id));
    const splitS3 = track.id === 'saa' && chapter.id === 's3';
    const parts = splitS3
      ? [chapter.lessons.slice(0, 2), chapter.lessons.slice(2, 3), chapter.lessons.slice(3)]
      : groups(chapter.lessons, 3);
    return parts.map((lessons, index): DailySession => {
      const id = splitS3 ? ['s3-1', 's3-recovery', 's3-2'][index] : `${chapter.id}-${index + 1}`;
      const topics = track.dailyTopics[id] ?? (splitS3 ? track.dailyTopics['s3-1'] : undefined) ?? plan?.topics ?? [];
      const references = topics.map(topic => track.lessons.find(item => item.id === topic)).filter(item => item !== undefined);
      const reference = references[0];
      const guided = lessons.every(lesson => lesson.tutorial);
      const qid = (lessonId: string, kind: string) => `${track.id}-learn-${lessonId}-${kind}`;
      const picked = guided ? [qid(lessons[lessons.length - 1].id, 'practice'), ...lessons.map(lesson => qid(lesson.id, 'transfer'))] : track.dailyQuestions[id] ?? [];
      const warmupQuestions = guided ? lessons.length > 1
        ? lessons.slice(0, 2).map(lesson => qid(lesson.id, 'check'))
        : [qid(lessons[0].id, 'check'), qid(lessons[0].id, 'practice')]
        : picked.slice(1, 3);
      const example = lessons[0].tutorial?.example.result ?? reference?.example ?? `${lessons[0].gist} ${lessons[0].exam}`;
      return {
        id,
        kind: 'learn',
        revision: guided ? 'explained-v1' : undefined,
        title: splitS3 ? ['Store files and control access', 'Recover and protect stored files', 'Choose storage and transfer options'][index] : parts.length === 1 ? chapter.title : `${chapter.title} · ${index + 1} of ${parts.length}`,
        objective: guided ? lessons.map(lesson => lesson.tutorial!.recap[0]).join(' ') : chapter.summary.length >= 20 ? chapter.summary : `${chapter.title}: ${chapter.summary}`,
        minutes: 75,
        lessonIds: lessons.map(lesson => lesson.id),
        topicIds: topics,
        questions: picked,
        bankQuestions: track.questions.filter(question => question.conceptId
          ? lessons.some(lesson => lesson.id === question.conceptId)
          : topics.includes(question.lesson)).map(question => question.id),
        warmupQuestions,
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
