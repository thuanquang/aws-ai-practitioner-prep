import type { CertificationTrack, TrackCourseLesson } from './types';
import type { LessonTutorial, TutorialCheck } from './tutorial';
import type { ExamQuestion } from './questions';
import { createCertificationState } from './state';
import { buildDailyCurriculum } from './daily';
import { tutorialRetries } from './tutorial-retries';

const lessonTitles: Record<string, string> = {
  'intro-exam': 'Learn to explain an AI decision',
  'intro-changes': 'Learning concepts as products change',
  'fund-nlp': 'From language and images to useful information',
  'fund-neural': 'How a neural network learns',
  'fund-activation': 'Why networks need activation functions',
  'ai-picker': 'Choose a service by its input and output',
  's3-model': 'How S3 stores and finds a file',
  's3-access': 'Let a user upload a private file',
  's3-recovery': 'Recover files and protect retained records',
};

export function learningQuestionId(trackId: string, lessonId: string, kind: 'check' | 'practice' | 'transfer') {
  return `${trackId}-learn-${lessonId}-${kind}`;
}

/** Retain original IDs/bank entries so existing progress remains valid. */
export function explainCourse(track: CertificationTrack, tutorials: Record<string, LessonTutorial>): CertificationTrack {
  const chapters = track.chapters.map(chapter => ({ ...chapter, lessons: chapter.lessons.map(lesson => {
    const tutorial = tutorials[lesson.id];
    if (!tutorial) throw new Error(`Missing ${track.id} tutorial: ${lesson.id}`);
    return { ...lesson, title: lessonTitles[lesson.id] ?? lesson.title, tutorial, check: tutorial.check, previousCheckAnswer: lesson.check.answer };
  }) }));
  const courseLessons: TrackCourseLesson[] = chapters.flatMap(chapter => chapter.lessons.map(lesson => ({
    ...lesson, chapter, guide: track.courseLessonById[lesson.id].guide,
  })));
  const learningQuestions = courseLessons.flatMap(lesson => {
    const index = lesson.chapter.lessons.findIndex(item => item.id === lesson.id);
    const topics = track.dailyTopics[`${lesson.chapter.id}-${Math.floor(index / 3) + 1}`] ?? [];
    const topic = topics[Math.min(index % 3, topics.length - 1)] ?? track.lessons.find(item => item.domain === lesson.chapter.domain)?.id ?? track.lessons[0].id;
    const question = (kind: 'check' | 'practice' | 'transfer', check: TutorialCheck): ExamQuestion => ({
      id: learningQuestionId(track.id, lesson.id, kind),
      domain: lesson.chapter.domain ?? track.lessons.find(item => item.id === topic)?.domain ?? 1,
      lesson: topic, conceptId: lesson.id, kind: 'single', source: 'guided-lesson',
      prompt: check.q, options: check.options, correct: [check.answer], explanation: check.why, hint: check.hint,
    });
    return (['check', 'practice', 'transfer'] as const).flatMap(kind => {
      const original = question(kind, lesson.tutorial![kind]);
      const retry = tutorialRetries[original.id];
      if (!retry) return [original];
      const retryId = `${original.id}-retry`;
      return [{ ...original, retryId }, {
        ...original, id: retryId, retryFor: original.id, prompt: retry.q, options: retry.options,
        correct: [retry.answer], explanation: retry.why, hint: retry.hint,
      }];
    });
  });
  const explained: CertificationTrack = {
    ...track, chapters, courseLessons,
    courseLessonById: Object.fromEntries(courseLessons.map(lesson => [lesson.id, lesson])),
    learningQuestions,
    questions: [...track.questions, ...learningQuestions],
    questionById: { ...track.questionById, ...Object.fromEntries(learningQuestions.map(question => [question.id, question])) },
    questionSources: { ...track.questionSources, 'guided-lesson': { name: 'Guided lesson checks', url: track.path, license: 'Original content' } },
    state: createCertificationState(track.questions, track.domains, track.roadmap.length, learningQuestions),
    learnerContext: `${track.id === 'saa' ? 'The learner has passed AI Practitioner, NOT Cloud Practitioner. Build on their AI knowledge, but assume no prior AWS infrastructure knowledge.' : 'Teach AI concepts from a concrete problem, defining the terms as they arise.'} Explain the mechanism and why the choice works before giving a rule. Define AWS, networking, identity, storage and security jargon inline. Use worked steps, consequences and the closest alternative. The goal is getting better every day without an exam deadline.`,
  };
  explained.dailyQuestions = Object.fromEntries(buildDailyCurriculum(explained).filter(day => day.kind === 'learn').map(day => [day.id, day.questions]));
  return explained;
}
