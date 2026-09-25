import type { LessonTutorial } from '../tutorial';
import { foundationTutorials } from './tutorial-foundations';
import { networkTutorials } from './tutorial-network';
import { computeTutorials } from './tutorial-compute';
import { integrationTutorials } from './tutorial-integration';
import { operationsTutorials } from './tutorial-operations';
import { databaseTutorials } from './tutorial-databases';
import { securityTutorials } from './tutorial-security';
import { costTutorials } from './tutorial-cost';

export const saaTutorials: Record<string, LessonTutorial> = {
  ...foundationTutorials,
  ...networkTutorials,
  ...computeTutorials,
  ...integrationTutorials,
  ...operationsTutorials,
  ...databaseTutorials,
  ...securityTutorials,
  ...costTutorials,
};
