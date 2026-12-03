import { planUnits } from './plan';
import { concepts, type ConceptId } from './syllabus';
import type { PlanUnit } from './types';

/** The unit where each concept is first taught, in plan order. */
export const firstTaughtIn = new Map<ConceptId, PlanUnit>();
for (const unit of planUnits) for (const task of unit.tasks) for (const id of task.teaches ?? []) if (!firstTaughtIn.has(id)) firstTaughtIn.set(id, unit);

export const conceptLabel = (id: ConceptId) => concepts[id];

/** What a day or week introduces, and what it relies on from earlier units, oldest first. */
export function unitLedger(unit: PlanUnit): { introduces: ConceptId[]; buildsOn: { id: ConceptId; unit: PlanUnit }[] } {
  const introduces = [...new Set(unit.tasks.flatMap(task => task.teaches ?? []))].filter(id => firstTaughtIn.get(id) === unit);
  const buildsOn = [...new Set(unit.tasks.flatMap(task => task.uses ?? []))]
    .map(id => ({ id, unit: firstTaughtIn.get(id)! }))
    .filter(entry => entry.unit && entry.unit !== unit)
    .sort((a, b) => a.unit.startDay - b.unit.startDay);
  return { introduces, buildsOn };
}
