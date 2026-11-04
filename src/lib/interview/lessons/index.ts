import type { InterviewLessonSet } from '../lesson-types';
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
