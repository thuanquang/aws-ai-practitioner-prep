import type { ReactTask } from './types';
import { resourceById } from './resources';
import { courseVideos, type CourseId, type Video } from './videos';

/** Everything a task needs beyond its position, title and minutes. */
type Rest = Omit<ReactTask, 'id' | 'part' | 'kind' | 'title' | 'minutes'>;
export const task = (id: string, part: ReactTask['part'], kind: ReactTask['kind'], minutes: number, title: string, rest: Rest): ReactTask =>
  ({ id, part, kind, title, minutes, ...rest });

/** One video, or every video from the first title to the second. */
export type Range = string | readonly [from: string, to: string];

const slugOf = ([title, , slug]: Video) => slug ?? title.toLowerCase().replace(/&/gu, 'and').replace(/["`.,:?!()#]/gu, '').replace(/[^a-z0-9]+/gu, '-').replace(/^-|-$/gu, '');

export function clips(course: CourseId, ranges: readonly Range[]): Video[] {
  const list: readonly Video[] = courseVideos[course];
  return ranges.flatMap(range => {
    const [from, to] = typeof range === 'string' ? [range, range] : range;
    const first = list.findIndex(video => video[0] === from), last = list.findIndex(video => video[0] === to);
    if (first < 0 || last < first) throw new Error(`${course}: no videos from "${from}" to "${to}"`);
    return list.slice(first, last + 1);
  });
}
/** A video named like its course gets the course page: LinkedIn sends the video's own address back to itself. */
export function videoUrl(course: CourseId, video: Video): string {
  const { url } = resourceById.get(course)!, slug = slugOf(video);
  return url.endsWith(`/${slug}`) ? url : `${url}/${slug}`;
}
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Which videos each watch task covers, so a test can prove that a course watched "all" is covered once. */
export const watched = new Map<string, { course: CourseId; titles: string[] }>();

/** A watch task: its minutes, its link and its list of videos come from the video table. */
export function watch(id: string, course: CourseId, title: string, ranges: readonly Range[], rest: Partial<Omit<ReactTask, 'id'>> = {}): ReactTask {
  const list = clips(course, ranges);
  watched.set(id, { course, titles: list.map(video => video[0]) });
  const minutes = Math.ceil(list.reduce((sum, video) => sum + video[1], 0) / 60);
  return {
    id, part: 'learn', kind: 'watch', title, minutes, resource: course, url: videoUrl(course, list[0]),
    skip: 'Copying notes word for word. Pause only to type an example yourself.',
    doneWhen: 'The videos are finished, and you typed at least one of their examples yourself.',
    ...rest,
    scope: `${list.length === 1 ? 'One video' : `${list.length} videos`}: ${list.map(video => `${video[0]} (${clock(video[1])})`).join(', ')}.${rest.scope ? ` ${rest.scope}` : ''}`,
  };
}

export const MDN = 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/';
export const REACT = 'https://react.dev/learn/';
export const TS = 'https://www.typescriptlang.org/docs/handbook/2/';

const HAND_SKIP = 'AI help of any kind, including AI suggestions in your editor. Do not open the solution before the target time is up.';

/**
 * The 20 minutes by hand from day 10 on: a new exercise if one starts today, then what is due,
 * then a small drill for days when nothing is.
 */
export function hand(day: number, drill: string, rest: Partial<Rest> & { start?: { id: string; n: number; title: string } } = {}): ReactTask {
  const { start, ...extra } = rest;
  return {
    id: `d${String(day).padStart(2, '0')}-hand`, part: 'hand', kind: 'hand', minutes: 20, section: 'hand', leaves: 'exercise',
    title: start ? `Start exercise ${start.n}: ${start.title}` : 'Exercises that are due',
    scope: start ? `Open **By hand**. Read exercise ${start.n}, start the clock, and write it from an empty file. Then do any other exercise marked due, oldest first.`
      : `Open **By hand** and do every exercise marked due, oldest first. Time left, or nothing due? ${drill}`,
    skip: HAND_SKIP,
    doneWhen: start ? `Exercise ${start.n} passes its check, with or without help, and you logged it honestly.` : 'Every due exercise is logged with its minutes. If none was due, the drill runs.',
    ...(start && { exerciseIds: [start.id] }),
    ...extra,
  };
}

/** By hand on days 1 to 9, before the exercises start: rebuild today's examples with everything closed. */
export const recall = (day: number, what: string, doneWhen: string, uses: ReactTask['uses']): ReactTask => ({
  id: `d${String(day).padStart(2, '0')}-hand`, part: 'hand', kind: 'hand', minutes: 20, leaves: 'exercise',
  title: 'Today\'s examples from memory', scope: what, skip: HAND_SKIP.replace(' Do not open the solution before the target time is up.', ' Keep the videos and your notes closed.'), doneWhen, uses,
});
