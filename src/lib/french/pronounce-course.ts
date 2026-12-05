import { frenchLessons } from './lessons';
import { planUnits } from './plan';
import { checkpoints, mockExams } from './assessment';
import { italicRuns, pronounceKey, speakable } from './pronounce';

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach(item => strings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach(item => strings(item, out));
  return out;
}

/** Every French item the course shows in italics, keyed as the manifest keys it, with the text to say. */
export function courseSpeakables(): Map<string, string> {
  const items = new Map<string, string>();
  for (const text of strings([frenchLessons, planUnits, checkpoints, mockExams])) {
    for (const run of italicRuns(text)) {
      const spoken = speakable(run);
      if (spoken && !items.has(pronounceKey(spoken))) items.set(pronounceKey(spoken), spoken);
    }
  }
  return items;
}
