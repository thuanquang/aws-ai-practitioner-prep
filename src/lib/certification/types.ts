import type { CourseChapter, CourseLesson } from './course';
import type { ExamQuestion } from './questions';
import type { createCertificationState } from './state';

export type CertificationId = 'aif' | 'saa';
export type ReferenceLesson = {
  id: string; title: string; domain: number; body: string[];
  example: string; trap: string; flow?: string[]; refs: string[];
};
export type TrackCourseLesson = CourseLesson & { chapter: CourseChapter; guide: string[]; refs?: string[] };
export type CertificationTrack = {
  id: CertificationId;
  code: string;
  title: string;
  shortTitle: string;
  path: string;
  minutes: number;
  checked: string;
  notice: string;
  noticesUrl: string;
  domains: readonly { id: number; name: string; weight: number; mock: number }[];
  sources: Record<string, { title: string; url: string }>;
  lessons: ReferenceLesson[];
  resources: { key: string; group: string; access: string; note: string }[];
  roadmap: { day: number; title: string; minutes: number; course: string[]; topics: string[]; refs: string[]; tasks: string[]; check: string }[];
  examNotes: string[];
  learnerContext: string;
  questions: ExamQuestion[];
  questionById: Record<string, ExamQuestion>;
  questionSources: Record<string, { name: string; url: string; license: string; licenseUrl?: string }>;
  chapters: CourseChapter[];
  courseLessons: TrackCourseLesson[];
  courseLessonById: Record<string, TrackCourseLesson>;
  guideObjectives: readonly string[];
  courseVideo: string;
  courseVideoMinutes: number;
  state: ReturnType<typeof createCertificationState>;
};
