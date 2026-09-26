"use client";
import RichText from './RichText';
import { useState } from "react";
import {
  BookmarkSimple,
  ArrowRight,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import {
  type ExamQuestion,
} from "@/lib/certification/questions";
import { type Progress } from "@/lib/certification/state";
import { useCertification } from "./CertificationContext";
import s from "./CertificationStudio.module.css";

export default function CertificationLibrary({
  progress,
  source,
  onSource,
  onPractice,
  onBookmark,
}: {
  progress: Progress;
  source: string;
  onSource: (source: string) => void;
  onPractice: (q: ExamQuestion) => void;
  onBookmark: (id: string) => void;
}) {
  const track = useCertification();
  const { id, domains, questionSources, sources, state: { bankQuestions } } = track;
  const eligibleIds = new Set(bankQuestions('all').map(question => question.id));
  const inventory = track.questions.filter(question => source === 'all' || question.source === source);
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState("all"),
    [domain, setDomain] = useState("all"),
    [page, setPage] = useState(0);
  const all = inventory.filter((q) => {
    const r = progress.records[q.id];
    return (
      (domain === "all" || q.domain === Number(domain)) &&
      `${q.prompt} ${r?.note ?? ''}`.toLowerCase().includes(search.toLowerCase()) &&
      ((status === "all" && eligibleIds.has(q.id)) ||
        (status === 'archived' && !eligibleIds.has(q.id)) ||
        (status === "unseen" && !r?.attempts) ||
        (status === "missed" && r?.attempts && !r.lastCorrect) ||
        (status === "saved" && r?.bookmarked) ||
        (status === "mastered" && r?.streak >= 2) ||
        (status === "notes" && r?.note))
    );
  });
  const current = Math.min(page, Math.max(0, Math.ceil(all.length / 15) - 1));
  return (
    <section className={s.library}>
      <div className={s.libraryTitle}>
        <h1>Question bank</h1>
        <select
          aria-label="Question source"
          value={source}
          onChange={(e) => onSource(e.target.value)}
        >
          <option value="all">
            All sources
          </option>
          {Object.entries(questionSources).filter(([id]) => track.questions.some(question => question.source === id)).map(([id, s]) => (
            <option value={id} key={id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <p>Approved questions are available for practice. Saved questions and notes also include historical versions. Open “Historical or excluded” to see preserved material and its review status.</p>
      {id === "saa" && (
        <aside className={s.morePractice}>
          <div>
            <strong>Practice on CertSafari</strong>
            <p>The 349 attributed CertSafari questions are also available on the original site. Progress there is separate from this app.</p>
          </div>
          <a href={sources.certsafari.url} target="_blank" rel="noreferrer">
            Open CertSafari <ArrowRight size={16} />
          </a>
        </aside>
      )}
      <div className={s.libraryControls}>
        <label>
          <span className={s.sr}>Search questions</span>
          <div className={s.searchInput}>
            <MagnifyingGlass size={17} />
            <input
              aria-label="Search questions"
              placeholder="Search questions…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
          </div>
        </label>
        <select
          aria-label="Question status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
        >
          {[
            ["all", "Current practice questions"],
            ["archived", "Historical or excluded"],
            ["unseen", "Not tried"],
            ["missed", "Missed"],
            ["saved", "Saved"],
            ["mastered", "Repeated success"],
            ["notes", "With notes"],
          ].map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        <select
          aria-label="Question domain"
          value={domain}
          onChange={(e) => {
            setDomain(e.target.value);
            setPage(0);
          }}
        >
          <option value="all">All domains</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
      <div className={s.libraryList}>
        {all.length ? (
          all.slice(current * 15, current * 15 + 15).map((q) => {
            const r = progress.records[q.id];
            const eligible = eligibleIds.has(q.id);
            const placement = track.placementByQuestionId?.[q.id] ?? track.curriculum?.placements.find(item => item.id === q.id);
            return (
              <article className={s.libraryRow} key={q.id}>
                <button
                  className={s.icon}
                  aria-label={
                    r?.bookmarked ? "Unsave question" : "Save question"
                  }
                  aria-pressed={Boolean(r?.bookmarked)}
                  onClick={() => onBookmark(q.id)}
                >
                  <BookmarkSimple
                    size={18}
                    weight={r?.bookmarked ? "fill" : "regular"}
                  />
                </button>
                <div>
                  <span className={s.meta}>
                    {questionSources[q.source]?.name ?? q.source} · {q.kind}{!eligible ? ' · preserved historical or excluded item' : ''}
                  </span>
                  <button
                    className={s.questionLink}
                    disabled={!eligible}
                    onClick={() => onPractice(q)}
                  >
                    <RichText inline>{q.prompt}</RichText>
                  </button>
                  {!eligible && <details><summary>Review disposition and original content</summary><p>{placement ? `${placement.status}: ${placement.rationale}` : 'Preserved for your history.'}</p>
                    {placement?.status === 'corrected' && eligibleIds.has(`${placement.id}@${placement.version}`) && <button className={s.textButton} onClick={() => onPractice(track.questionById[`${placement.id}@${placement.version}`])}>Practice the corrected version</button>}
                    <ol>{q.options.map((option, index) => <li key={index}><RichText inline>{option}</RichText></li>)}</ol>
                    <p>Original explanation, retained for historical context. Use the disposition above for corrections.</p><RichText>{q.explanation}</RichText>
                  </details>}
                  {r?.note && <RichText className={s.notePreview}>{r.note}</RichText>}
                </div>
                <span className={s.libraryStatus}>
                  {r?.streak >= 2
                    ? "Repeated success"
                    : !r?.attempts
                      ? "Not tried"
                      : r.lastCorrect
                        ? "Correct"
                        : "Review"}
                  <small>
                    {r?.attempts ? `${r.correct}/${r.attempts} correct` : ""}
                  </small>
                </span>
                <button
                  className={s.icon}
                  aria-label="Practice question"
                  disabled={!eligible}
                  onClick={() => onPractice(q)}
                >
                  <ArrowRight size={18} />
                </button>
              </article>
            );
          })
        ) : (
          <div className={s.loading}>
            <h2>No matching questions</h2>
            <p>Try a different filter.</p>
          </div>
        )}
      </div>
      <footer className={s.libraryFooter}>
        <span>
          {all.length} {all.length === 1 ? "question" : "questions"}
        </span>
        <button
          className={s.secondary}
          disabled={current === 0}
          onClick={() => setPage(current - 1)}
        >
          Previous
        </button>
        <span>
          {current + 1}/{Math.max(1, Math.ceil(all.length / 15))}
        </span>
        <button
          className={s.secondary}
          disabled={(current + 1) * 15 >= all.length}
          onClick={() => setPage(current + 1)}
        >
          Next
        </button>
      </footer>
    </section>
  );
}
