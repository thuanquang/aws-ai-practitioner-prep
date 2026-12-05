"use client";
import { Children, createContext, isValidElement, useContext, useState, type ReactNode } from "react";
import { SpeakerHigh } from "@phosphor-icons/react";
import { pronounceKey, pronunciation, speakable, type Pronunciation } from "@/lib/french/pronounce";

/** Inside this provider, French italics in RichText get a button that says them aloud. */
const PronounceEnabled = createContext(false);

export function PronounceProvider({ children }: { children: ReactNode }) {
  return <PronounceEnabled.Provider value>{children}</PronounceEnabled.Provider>;
}

function plainText(node: ReactNode): string {
  return Children.toArray(node).map(child => typeof child === "string" || typeof child === "number" ? String(child)
    : isValidElement<{ children?: ReactNode }>(child) ? plainText(child.props.children) : "").join("");
}

let playing: HTMLAudioElement | null = null;

/** Tier 3: the browser's own French voice, for items with no file or when the file fails to load. */
function sayWithBrowser(text: string, done: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return done();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-FR";
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang === "fr-FR" && /natural|google/i.test(v.name)) ?? voices.find(v => v.lang === "fr-FR")
    ?? voices.find(v => v.lang.startsWith("fr"));
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;
  utterance.onend = done;
  utterance.onerror = done;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function sourceNote(source: Pronunciation | undefined): string {
  if (source?.speaker) return `Recorded by ${source.speaker}, Lingua Libre (CC BY-SA 4.0)`;
  if (source) return "Generated voice";
  return "Your browser's French voice";
}

export function SayButton({ text }: { text: string }) {
  const [busy, setBusy] = useState(false);
  const source = pronunciation(pronounceKey(text));
  const note = sourceNote(source);

  function play() {
    playing?.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setBusy(true);
    const done = () => setBusy(false);
    if (!source) return sayWithBrowser(text, done);
    const audio = new Audio(source.src);
    playing = audio;
    let fellBack = false;
    const fallBack = () => { if (!fellBack) { fellBack = true; sayWithBrowser(text, done); } };
    audio.onended = done;
    audio.onpause = done;
    audio.onerror = fallBack;
    audio.play().catch(error => { if ((error as DOMException)?.name !== "AbortError") fallBack(); });
  }

  return <button type="button" className="say-button" data-busy={busy || undefined} onClick={play}
    aria-label={`Hear "${text}". ${note}`} title={note}><SpeakerHigh size={14} weight="bold" aria-hidden /></button>;
}

/** RichText's italic: French italics get a button after them; elsewhere it is a plain <em>. */
export function FrenchEm({ children, inline = false }: { children?: ReactNode; inline?: boolean }) {
  const enabled = useContext(PronounceEnabled);
  // Inline rich text sits inside labels and titles, where a button would toggle the label's checkbox.
  const spoken = enabled && !inline ? speakable(plainText(children)) : null;
  if (!spoken) return <em>{children}</em>;
  return <><em>{children}</em><SayButton text={spoken} /></>;
}
