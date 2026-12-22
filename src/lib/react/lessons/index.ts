import type { InterviewLessonSet } from '../../interview/lesson-types';
import { javascriptLessons } from './javascript';
import { agentLessons } from './agent';
import { reviewLessons } from './review';

/**
 * In-app lessons, only where free resources are weak: reading, planning, reviewing and explaining code
 * that an agent wrote, and two JavaScript ideas the level check showed were missing.
 */
export const reactLessons: InterviewLessonSet = { ...javascriptLessons, ...agentLessons, ...reviewLessons };
