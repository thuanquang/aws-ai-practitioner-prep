import type { LessonTutorial } from './tutorial';
import type { ExamQuestion } from './questions';

/** Editorial records are explicit data, never inferred from source tags at runtime. */
export type QuestionPlacement = {
  id: string;
  version: string;
  status: 'approved' | 'corrected' | 'quarantined' | 'out-of-scope' | 'pending';
  primaryDayId: string | null;
  testedConcepts: string[];
  prerequisites: string[];
  sections: { lessonId: string; sectionId: string }[];
  rationale: string;
  distractorDistinctions: string;
  sources: { url: string; note: string }[];
  placementReviewed: boolean;
  answerReviewed: boolean;
  teachingReviewed: boolean;
  correction?: Partial<ExamQuestion>;
  estimatedMinutes?: number;
};

export type DailyPacing = { recall: number; teaching: number; workedExample: number; reasoning: number; bank: number; reflection: number };

export type CurriculumUnit = {
  id: string;
  title: string;
  objective: string;
  domain: number;
  concepts: string[];
  prerequisites: string[];
  prerequisiteSummary: string;
  teachingMinutes: number;
  tutorial: LessonTutorial;
  taskIds: string[];
  editorialReviewed: boolean;
  sessionRole?: 'teaching' | 'application';
  pacing?: DailyPacing;
};

export type CurriculumPackage = {
  version: string;
  units: CurriculumUnit[];
  placements: QuestionPlacement[];
  originals: ExamQuestion[];
  coverage: { taskId: string; objective: string; concepts: string[]; unitIds: string[]; questionIds: string[]; reviewed: boolean }[];
};
