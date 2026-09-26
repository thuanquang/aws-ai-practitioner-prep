"use client";
import RichText from './RichText';
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowSquareOut, Check, X } from "@phosphor-icons/react";
import { useCertification } from "./CertificationContext";
import type { TrackCourseLesson } from "@/lib/certification/types";
import {
  chapterMinutes,
  formatMinutes,
  relevanceLabel,
  type CourseChapter,
} from "@/lib/certification/course";
import type { Progress } from "@/lib/certification/state";
import s from "./CertificationStudio.module.css";
import LessonTeaching from './LessonTeaching';
import { learningOptionOrder } from '@/lib/certification/learning-options';

export function nextCourseLesson(progress: Progress, chapter?: CourseChapter, lessons: TrackCourseLesson[] = [], revision = 'explained-v1') {
  const pool = chapter ? chapter.lessons : lessons;
  return (pool.find(l => progress.course[`${l.id}:${revision}`] === undefined && (revision !== 'explained-v1' || progress.course[l.id] === undefined)) ?? pool[0]).id;
}

export default function CertificationCourse({ progress, update, lessonId, onLesson, onPractice }: {
  progress: Progress;
  update: (fn: (p: Progress) => Progress) => void;
  lessonId: string;
  onLesson: (id: string) => void;
  onPractice: (domain: number) => void;
}) {
  const track = useCertification();
  const { domains, chapters, courseLessons, courseLessonById, guideObjectives, sources } = track;
  const articleRef = useRef<HTMLElement>(null);
  const lesson = courseLessonById[lessonId] ?? courseLessons[0];
  const chapter = lesson.chapter;
  const chapterIndex = chapters.indexOf(chapter);
  const position = courseLessons.findIndex(l => l.id === lesson.id);
  const previous = courseLessons[position - 1];
  const next = courseLessons[position + 1];
  const lastInChapter = chapter.lessons[chapter.lessons.length - 1].id === lesson.id;
  const progressKey = (id: string) => `${id}:${track.curriculum?.version ?? 'explained-v1'}`;
  const answer = progress.course[progressKey(lesson.id)];
  const answered = answer !== undefined;
  // Stable across re-renders, varied across lessons, and independent of track globals.
  const order = learningOptionOrder(`lesson-${lesson.id}`, lesson.check.options.length);
  const hasCurrentCheck = (id:string) => progress.course[progressKey(id)] !== undefined || (!track.curriculum && progress.course[id] !== undefined);
  const done = courseLessons.filter(l => hasCurrentCheck(l.id));
  const right = done.filter(l => progress.course[progressKey(l.id)] !== undefined ? progress.course[progressKey(l.id)] === l.check.answer : progress.course[l.id] === l.previousCheckAnswer).length;
  const readTotal = chapters.reduce((n, c) => n + chapterMinutes(c), 0);
  const coreLeft = chapters.filter(c => c.relevance === "core")
    .reduce((n, c) => n + c.lessons.filter(l => !hasCurrentCheck(l.id)).length, 0);
  const choose = (option: number) => {
    if (answered) return;
    update(p => ({ ...p, course: { ...p.course, [progressKey(lesson.id)]: option } }));
  };
  const retry = () => update(p => {
    const course = { ...p.course };
    delete course[progressKey(lesson.id)];
    return { ...p, course };
  });

  useEffect(() => { articleRef.current?.scrollTo({ top: 0 }); }, [lesson.id]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [role=dialog]")) return;
      const n = Number(event.key);
      if (n >= 1 && n <= order.length && !answered) choose(order[n - 1]);
      else if (event.key === "ArrowRight" && next) onLesson(next.id);
      else if (event.key === "ArrowLeft" && previous) onLesson(previous.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className={`${s.reading} ${s.course}`}>
      <aside className={s.sideList}>
        <div className={s.courseSummary}>
          <h2>Your lesson library</h2>
          <p>{courseLessons.length} explained lessons with worked examples. About {formatMinutes(readTotal)} of reading, plus time to practice. Use Today for the guided learning sequence; explore any topic here.</p>
          <progress aria-label="Library checks attempted" value={done.length} max={courseLessons.length} />
          <small>
            {done.length}/{courseLessons.length} library checks attempted · {done.length ? `${right} ${right === 1 ? "check" : "checks"} right` : `${coreLeft} are exam core`}
          </small>
          <a href={track.courseVideo} target="_blank" rel="noreferrer">
            Original video · optional <ArrowSquareOut size={13} />
          </a>
        </div>
        {chapters.map((c, i) => {
          const finished = c.lessons.filter(l => hasCurrentCheck(l.id)).length;
          return (
    <button key={c.id} aria-current={c === chapter ? "step" : undefined} onClick={() => onLesson(nextCourseLesson(progress, c, [], track.curriculum?.version))}>
              <span className={s.dayNumber} data-done={finished === c.lessons.length || undefined}>
                {finished === c.lessons.length ? <Check size={14} /> : i + 1}
              </span>
              <span className={s.chapterName}>
                {c.title}
                <small>
                  <span data-relevance={c.relevance}>{relevanceLabel[c.relevance]}</span> · {finished}/{c.lessons.length}
                </small>
              </span>
            </button>
          );
        })}
      </aside>
      <article className={s.article} ref={articleRef}>
        <span className={s.meta}>
          Chapter {chapterIndex + 1} of {chapters.length} ·{" "}
          {formatMinutes(chapterMinutes(chapter))} to read
          <span className={s.courseMobileProgress}> · {done.length}/{courseLessons.length} lessons done</span>
        </span>
        <div className={s.chapterHead}>
          <strong>{chapter.title}</strong>
          <span data-relevance={chapter.relevance}>{relevanceLabel[chapter.relevance]}</span>
        </div>
        <RichText className={s.chapterSummary}>{chapter.summary}</RichText>
        {track.id === "saa" && (chapter.videoUrl || chapter.videoStart !== undefined) && (
          <a className={s.videoLink} href={chapter.videoUrl ?? `${track.courseVideo}&t=${chapter.videoStart}s`} target="_blank" rel="noreferrer">
            Watch this chapter · optional <ArrowSquareOut size={15} />
          </a>
        )}
        <ol className={s.stepper} aria-label={`${chapter.title} lessons`}>
          {chapter.lessons.map((l, i) => {
            const a = progress.course[progressKey(l.id)];
            return (
              <li key={l.id}>
                <button
                  aria-current={l.id === lesson.id ? "step" : undefined}
                  data-state={a === undefined ? undefined : a === l.check.answer ? "right" : "wrong"}
                  aria-label={`Lesson ${i + 1}: ${l.title}${a === undefined ? "" : a === l.check.answer ? ", check correct" : ", check missed"}`}
                  onClick={() => onLesson(l.id)}
                >
                  {a === undefined ? i + 1 : a === l.check.answer ? <Check size={12} weight="bold" /> : <X size={12} weight="bold" />}
                </button>
              </li>
            );
          })}
        </ol>
        <h1 className={s.lessonTitle}>{lesson.title}</h1>
        {(lesson.extra || lesson.light || lesson.guide.length > 0) && (
          <div className={s.lessonTags}>
            {lesson.extra && chapter.videoMinutes > 0 && <span>Not in the video</span>}
            {lesson.light && <span>Low exam weight</span>}
            {lesson.guide.length > 0 && <small>Exam guide {lesson.guide.join(" · ")}</small>}
          </div>
        )}
        {progress.course[lesson.id] !== undefined && answer === undefined && <p className={s.chapterSummary}>Your previous check is saved. This explanation has a new check you can try below.</p>}
        {lesson.tutorial && <LessonTeaching tutorial={lesson.tutorial} />}
        <section className={s.quickCheck} aria-labelledby="quick-check-title">
          <h2 id="quick-check-title">Quick check</h2>
          <RichText className={s.checkQuestion}>{lesson.check.q}</RichText>
          {lesson.check.hint && !answered && <details><summary>Help me reason it through</summary><RichText>{lesson.check.hint}</RichText></details>}
          <div className={s.checkOptions}>
            {order.map((option, i) => {
              const state = !answered ? undefined
                : option === lesson.check.answer ? "right"
                : option === answer ? "wrong" : "muted";
              return (
                <button key={option} disabled={answered} data-state={state} onClick={() => choose(option)}>
                  <span>{i + 1}</span>
                  <RichText inline>{lesson.check.options[option]}</RichText>
                  {state === "right" && <Check size={16} weight="bold" aria-label="Correct answer" />}
                  {state === "wrong" && <X size={16} weight="bold" aria-label="Your answer" />}
                </button>
              );
            })}
          </div>
          {answered && (
            <div className={s.checkResult} role="status" data-state={answer === lesson.check.answer ? "right" : "wrong"}>
              <strong>{answer === lesson.check.answer ? "Correct." : "Not quite."}</strong><RichText>{lesson.check.why}</RichText>
              <button className={s.textButton} onClick={retry}>Try again</button>
            </div>
          )}
        </section>
        {lesson.refs?.length ? <div className={s.references}>
          {lesson.refs.map(key => sources[key] && <a key={key} href={sources[key].url} target="_blank" rel="noreferrer">{sources[key].title}<ArrowSquareOut size={13} /></a>)}
        </div> : null}
        <div className={s.lessonNav}>
          <button className={s.secondary} disabled={!previous} onClick={() => previous && onLesson(previous.id)}>
            <ArrowLeft size={17} />
            Previous
          </button>
          {next ? (
            <button className={s.primary} onClick={() => onLesson(next.id)}>
              {lastInChapter ? `Next: ${next.chapter.title}` : "Next lesson"}
              <ArrowRight size={17} />
            </button>
          ) : (
            <span className={s.muted}>
              {done.length === courseLessons.length ? "All library checks attempted. Today tracks the full learning requirements." : `${courseLessons.length - done.length} library checks still unattempted.`}
            </span>
          )}
        </div>
        {lastInChapter && chapter.domain && (
          <button className={s.textButton} onClick={() => onPractice(chapter.domain!)}>
            Practice {domains[chapter.domain - 1].name} questions
            <ArrowRight size={15} />
          </button>
        )}
        <p className={s.fine}>
          Keys: 1–{order.length} to answer, ← → to move. Explanations and worked examples are included here. Linked sources and videos are optional references.
        </p>
      </article>
    </section>
  );
}
