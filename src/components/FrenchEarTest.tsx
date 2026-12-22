"use client";
import { useRef, useState } from "react";
import { SpeakerHigh } from "@phosphor-icons/react";
import RichText from "./RichText";
import f from "./FrenchCourse.module.css";
import { EAR_PASS, EAR_QUESTIONS, earClip, earQuiz, earRecordings, earSets, type EarQuestion } from "@/lib/french/ear";

/** Hear one word from a random speaker, pick which word it was. Scores stay on the page only. */
export default function FrenchEarTest() {
  const [setId, setSetId] = useState(earSets[0].id);
  const [questions, setQuestions] = useState<EarQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement | null>(null);
  const set = earSets.find(item => item.id === setId)!;
  const question = questions[index];
  const answer = answers[index];
  const score = answers.filter((value, i) => value === questions[i].clip.word).length;
  const finished = questions.length > 0 && index >= questions.length;

  function play(src: string) {
    audio.current?.pause();
    setError("");
    const clip = new Audio(src);
    audio.current = clip;
    clip.play().catch(failure => {
      if ((failure as DOMException)?.name !== "AbortError") setError("That recording did not load. Press Play again, or skip this one.");
    });
  }
  function start(id: string) {
    const next = earQuiz(earSets.find(item => item.id === id)!);
    setSetId(id); setQuestions(next); setAnswers([]); setIndex(0);
    play(next[0].clip.src);
  }
  function choose(word: string) {
    if (answer) return;
    setAnswers(previous => [...previous, word]);
  }
  function next() {
    const following = questions[index + 1];
    setIndex(index + 1);
    if (following) play(following.clip.src);
  }
  /** A clip that will not load must not count against the learner, so it is swapped for another question. */
  function skip() {
    const spare = earQuiz(set).find(item => item.clip.src !== question.clip.src)!;
    setQuestions(previous => previous.map((item, i) => i === index ? spare : item));
    play(spare.clip.src);
  }

  return (
    <div className={f.ear}>
      <div className={f.modes} role="group" aria-label="Ear test set">
        {earSets.map(item => <button key={item.id} type="button" aria-pressed={item.id === setId}
          onClick={() => { audio.current?.pause(); setSetId(item.id); setQuestions([]); setAnswers([]); setIndex(0); setError(""); }}>{item.title}</button>)}
      </div>
      <p className={f.small}><b>{set.level}.</b></p>
      <RichText>{set.why}</RichText>

      {!questions.length && <div className={f.unitActions}><button type="button" onClick={() => start(setId)}>Start: {EAR_QUESTIONS} words</button></div>}

      {question && <div className={f.earCard}>
        <div className={f.promptHead}><b>Word {index + 1} of {questions.length}</b><span className={f.small}>{score} right so far</span></div>
        <div className={f.unitActions}><button type="button" onClick={() => play(question.clip.src)}><SpeakerHigh size={16} weight="bold" /> Play again</button></div>
        <div className={f.earChoices} role="group" aria-label="Which word did you hear?">
          {question.options.map(word => <button key={word} type="button" lang="fr" disabled={Boolean(answer)} onClick={() => choose(word)}
            data-result={answer ? word === question.clip.word ? "right" : word === answer ? "wrong" : undefined : undefined}>{word}</button>)}
        </div>
        <div aria-live="polite">
          {answer && <p className={f.earResult}>
            <b>{answer === question.clip.word ? "Right." : `It was « ${question.clip.word} ».`}</b>{" "}
            <span className={f.small}>Voice: {question.clip.speaker}, Lingua Libre (CC BY-SA 4.0).</span>
          </p>}
        </div>
        {answer && answer !== question.clip.word && <div className={f.unitActions}>
          {question.options.map(word => <button key={word} type="button" lang="fr" onClick={() => {
            // The same voice for both words when we have it, so only the sound differs.
            const clips = earRecordings[word].map(entry => earClip(word, entry));
            play((clips.find(clip => clip.speaker === question.clip.speaker) ?? clips[0]).src);
          }}>Compare: {word}</button>)}
        </div>}
        {answer ? <div className={f.unitActions}><button type="button" onClick={next}>{index + 1 === questions.length ? "See your score" : "Next word"}</button></div>
          : error && <div className={f.unitActions}><button type="button" onClick={skip}>Skip this one</button></div>}
        {error && <p className={f.error} role="alert">{error}</p>}
      </div>}

      {finished && <div className={f.earCard} aria-live="polite">
        <b>{score} of {questions.length}{score >= EAR_PASS ? ": pass" : `: not yet, ${EAR_PASS} is a pass`}</b>
        <span className={f.small}>{score >= EAR_PASS ? "Come back to this set in a week. If you pass again, your ear has it." : "Reread the tip above, then do one more round. Two rounds a day beat ten in one sitting."}</span>
        <div className={f.unitActions}><button type="button" onClick={() => start(setId)}>Another round</button></div>
      </div>}
    </div>
  );
}
