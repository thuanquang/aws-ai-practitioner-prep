import type { InterviewLessonSet } from '../../interview/lesson-types';
import { soundLessons } from './sounds';
import { grammarLessons } from './grammar';
import { workLessons } from './work';
import { numberLessons } from './numbers';

/**
 * In-app gap lessons: only where free resources are weak for this learner. They use the
 * interview lesson shape and view (problem, sections, worked example, misconception, recap, checks).
 */
export const frenchLessons: InterviewLessonSet = { ...soundLessons, ...numberLessons, ...grammarLessons, ...workLessons };
