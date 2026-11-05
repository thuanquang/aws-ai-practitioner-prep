import type { InterviewLessonSet, PracticeSet } from '../lesson-types';
import { corePractice } from './practice-core';
import { depthPractice } from './practice-depth';
import type { InterviewItem } from '../opswat';
import { cppCoreLessons } from './cpp-core';
import { cppAdvancedLessons } from './cpp-advanced';
import { systemsDomainLessons } from './systems-domain';
import { testingLessons } from './testing';
import { agenticLessons } from './agentic';
import { codingLessons } from './coding';

export const interviewLessons: InterviewLessonSet = {
  ...cppCoreLessons, ...cppAdvancedLessons, ...systemsDomainLessons, ...testingLessons, ...agenticLessons, ...codingLessons,
};

/** Tasks are short actions; this is a planning estimate for the day totals. */
export const TASK_MINUTES = 10;

/** Study time for one item: a lesson's own estimate, or the task's planning estimate. */
export const itemMinutes = (item: InterviewItem) =>
  item.kind === 'lesson' ? interviewLessons[item.id]?.minutes ?? 0 : item.minutes ?? TASK_MINUTES;

/** Practice problems for coding lessons, keyed by lesson id. */
export const interviewPractice: PracticeSet = { ...corePractice, ...depthPractice };
