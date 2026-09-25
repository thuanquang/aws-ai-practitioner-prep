"use client";
import RichText from './RichText';
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "@phosphor-icons/react";
import type { ChatMessage } from "@/lib/certification/state";
import { useCertification } from "./CertificationContext";
import { trackEndpoint } from "@/lib/certification/tracks";
import s from "./CertificationStudio.module.css";

export default function CertificationCoach({
  clientId,
  questionId,
  answer,
  history,
  revealed,
  onReply,
}: {
  clientId: string;
  questionId: string;
  answer: number[];
  history: ChatMessage[];
  revealed: boolean;
  onReply: (messages: ChatMessage[]) => void;
}) {
  const track = useCertification();
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<"English" | "Vietnamese">("English");
  const controller = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [history, pending, error]);
  async function ask(text: string) {
    const message = text.trim();
    if (!message || pending) return;
    setPending(message);
    setError("");
    setDraft("");
    const request = new AbortController();
    controller.current = request;
    try {
      const response = await fetch(trackEndpoint(track, "tutor"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          questionId,
          answer,
          history: history.slice(-12),
          message,
          language,
          stage: revealed ? "review" : "hint",
        }),
        signal: request.signal,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error || "The coach is unavailable. Please try again.",
        );
      if (!request.signal.aborted)
        onReply([
          { role: "user", content: message },
          { role: "assistant", content: data.text },
        ]);
    } catch (e) {
      if (!request.signal.aborted) {
        setError(
          e instanceof Error
            ? e.message
            : "The coach is unavailable. Please try again.",
        );
        setDraft(message);
      }
    } finally {
      if (!request.signal.aborted) {
        setPending("");
        input.current?.focus();
      }
    }
  }
  return (
    <div className={s.chat}>
      <div className={s.chatHead}>
        <span>{revealed ? "Let’s work it out" : "Hints, not the answer"}</span>
        <select
          aria-label="Coach language"
          value={language}
          onChange={(e) => setLanguage(e.target.value as typeof language)}
        >
          <option>English</option>
          <option>Vietnamese</option>
        </select>
      </div>
      <div
        className={s.chatMessages}
        role="log"
        aria-label="Explanation chat"
        aria-live="polite"
        aria-relevant="additions text"
      >
        {!history.length && !pending && (
          <div className={s.chatWelcome}>
            <h2>What’s confusing?</h2>
            <p>Ask from zero, or talk through your reasoning.</p>
            <span>No AWS expertise assumed.</span>
          </div>
        )}
        {history.map((m, i) => (
          <div key={i} className={m.role === "user" ? s.chatUser : s.chatCoach}>
            <span>{m.role === "user" ? "You" : "Coach"}</span>
            <RichText>{m.content}</RichText>
          </div>
        ))}
        {pending && (
          <>
            <div className={s.chatUser}>
              <span>You</span>
              <RichText>{pending}</RichText>
            </div>
            <div className={s.chatCoach}>
              <span>Coach</span>
              <p>Thinking…</p>
            </div>
          </>
        )}
        {error && (
          <p className={s.incorrectText} role="alert">
            {error}
          </p>
        )}
        <div ref={bottom} />
      </div>
      <div className={s.chatCompose}>
        <div className={s.chatSuggestions}>
          {(revealed
            ? ["Explain simply", "Compare the options", "Quiz me"]
            : ["Give me a hint", "Explain the terms"]
          ).map((label) => (
            <button
              key={label}
              disabled={Boolean(pending)}
              onClick={() => ask(label)}
            >
              {label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(draft);
          }}
        >
          <textarea
            ref={input}
            aria-label="Message your coach"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={1800}
            placeholder="Ask a follow-up…"
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void ask(draft);
              }
            }}
          />
          <button
            type="submit"
            disabled={Boolean(pending) || !draft.trim()}
            aria-label="Send message"
          >
            <ArrowUp size={19} />
          </button>
        </form>
        <span className={s.chatNote}>
          AI can make mistakes. Check the AWS references.
        </span>
      </div>
    </div>
  );
}
