"use client";
import { useState } from "react";
import RichText from "./RichText";
import f from "./FrenchCourse.module.css";
import {
  COACH_HISTORY_LIMIT, COACH_MESSAGE_LIMIT, coachLevels, coachModes, modeLabels, scenarios, voicePrompts,
  type CoachLevel, type CoachMode, type ScenarioId,
} from "@/lib/french/coach";

type Turn = { role: "user" | "assistant"; content: string };

/** Text coach (correction, role-play, questions) plus prompts for spoken practice in a voice assistant. */
export default function FrenchCoach({ defaultLevel }: { defaultLevel: CoachLevel }) {
  const [mode, setMode] = useState<CoachMode>("correct");
  const [level, setLevel] = useState<CoachLevel>(defaultLevel);
  const [scenario, setScenario] = useState<ScenarioId>(scenarios.find(item => item.level === defaultLevel)?.id ?? "self-intro");
  const [hintsFirst, setHintsFirst] = useState(true);
  const [explainIn, setExplainIn] = useState<"English" | "Vietnamese">("English");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState("");

  const restart = () => { setTurns([]); setError(""); };

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/french/coach", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, level, explainIn, message, history: turns.slice(-COACH_HISTORY_LIMIT), ...(mode === "roleplay" && { scenario }), ...(mode === "correct" && hintsFirst && { hintsFirst }) }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.text !== "string") throw new Error(data.error ?? "The coach is unavailable right now.");
      setTurns(previous => [...previous, { role: "user", content: message }, { role: "assistant", content: data.text }]);
      setDraft("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The coach is unavailable right now.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setManual("");
      setTimeout(() => setCopied(current => current === id ? "" : current), 2000);
    } catch { setManual(id); }
  }

  return (
    <div className={f.coach}>
      <div className={f.modes} role="group" aria-label="Coach mode">
        {coachModes.map(item => (
          <button key={item} type="button" aria-pressed={mode === item} onClick={() => { setMode(item); restart(); }}>{modeLabels[item].title}</button>
        ))}
      </div>
      <p className={f.small}>{modeLabels[mode].detail}</p>
      <div className={f.coachOptions}>
        <label><span>Level</span>
          <select value={level} onChange={event => { setLevel(event.target.value as CoachLevel); restart(); }}>
            {coachLevels.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label><span>Explain in</span>
          <select value={explainIn} onChange={event => setExplainIn(event.target.value as "English" | "Vietnamese")}>
            <option value="English">English</option>
            <option value="Vietnamese">Vietnamese</option>
          </select>
        </label>
        {mode === "correct" && <label className={f.hints}><input type="checkbox" checked={hintsFirst} onChange={event => { setHintsFirst(event.target.checked); restart(); }} /><span>Hints first: show me where, let me fix it</span></label>}
        {mode === "roleplay" && <label className={f.grow}><span>Situation</span>
          <select value={scenario} onChange={event => { setScenario(event.target.value as ScenarioId); restart(); }}>
            {scenarios.map(item => <option key={item.id} value={item.id}>{item.level} · {item.title}</option>)}
          </select>
        </label>}
      </div>

      {turns.length > 0 && <ol className={f.chat} aria-label="Conversation">
        {turns.map((turn, index) => (
          <li key={index} data-role={turn.role}>
            {turn.role === "assistant" ? <RichText>{turn.content}</RichText> : <p>{turn.content}</p>}
          </li>
        ))}
      </ol>}

      <form className={f.composer} onSubmit={event => { event.preventDefault(); void send(draft); }}>
        <textarea rows={mode === "correct" ? 5 : 3} maxLength={COACH_MESSAGE_LIMIT} value={draft} aria-label="Message to the coach"
          placeholder={modeLabels[mode].placeholder} onChange={event => setDraft(event.target.value)}
          onKeyDown={event => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void send(draft); } }} />
        <div className={f.composerActions}>
          {mode === "roleplay" && turns.length === 0 && <button type="button" disabled={busy} onClick={() => void send("Let's start. Please open the role-play.")}>Start the role-play</button>}
          <button type="submit" disabled={busy || !draft.trim()}>{busy ? "Thinking…" : "Send"}</button>
          {turns.length > 0 && <button type="button" disabled={busy} onClick={restart}>New conversation</button>}
          <span className={f.small}>{draft.length}/{COACH_MESSAGE_LIMIT} · Ctrl+Enter sends · chats are not saved</span>
        </div>
      </form>
      {error && <p className={f.error} role="alert">{error}</p>}

      <div className={f.prompts}>
        <h3>Voice practice prompts</h3>
        <p className={f.small}>Copy one into a normal Gemini chat, send it, then tap Live and talk. Live cannot open your notebook or a Gem, so the prompt has to be in the chat. They are filled in for level {level}. ChatGPT voice works the same way.</p>
        <ul>
          {voicePrompts(level).map(prompt => (
            <li key={prompt.id}>
              <div className={f.promptHead}><b>{prompt.title}</b><span className={f.small}>{prompt.when}</span>
                <button type="button" onClick={() => void copy(prompt.id, prompt.text)}>{copied === prompt.id ? "Copied" : "Copy"}</button>
              </div>
              {manual === prompt.id ? <textarea readOnly rows={5} value={prompt.text} aria-label={`${prompt.title} prompt`} onFocus={event => event.currentTarget.select()} autoFocus />
                : <p className={f.promptText}>{prompt.text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
