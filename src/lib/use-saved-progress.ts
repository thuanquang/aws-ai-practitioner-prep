"use client";
import { useCallback, useEffect, useRef, useState } from "react";

function equal(a: unknown, b: unknown): boolean {
  const normalize = (value: unknown): unknown => Array.isArray(value) ? value.map(normalize)
    : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, normalize(v)])) : value;
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

/** One save policy for both tracks: load first, serialize writes, compare-and-set,
 * retain unsaved drafts, flush before navigation, never overwrite a stale copy. */
export function useSavedProgress<T>(endpoint: string, empty: () => T, parse: (value: unknown) => T, serialize: (value:T)=>unknown = value=>value) {
  const [progress, setProgress] = useState<T>(empty);
  const [loaded, setLoaded] = useState(false);
  const [restoreCount, setRestoreCount] = useState(0);
  const [workspace, setWorkspace] = useState("");
  const [status, setStatus] = useState("Loading");
  const [conflict, setConflict] = useState(false);
  const state = useRef({ data: progress, revision: 0, dirty: false, loaded: false, conflict: false, key: "", sequence: 0 });
  const inflight = useRef<Promise<boolean> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const parser = useRef(parse);
  parser.current = parse;
  const serializer = useRef(serialize);
  serializer.current = serialize;
  const emptyRef = useRef(empty);

  const backup = useCallback(() => {
    const s = state.current;
    if (!s.key) return;
    try { sessionStorage.setItem(s.key, JSON.stringify({ revision: s.revision, progress: serializer.current(s.data) })); } catch { /* The unsaved warning remains active. */ }
  }, []);

  const load = useCallback(async (discard = false) => {
    const sequenceAtStart = state.current.sequence;
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const payload = await response.json();
      if (!discard && state.current.loaded && state.current.sequence !== sequenceAtStart) return;
      const remote = payload.progress ? parser.current(payload.progress) : emptyRef.current();
      const key = `prep-draft:${payload.workspaceId}:${endpoint}`;
      let data = remote, dirty = false, stale = false;
      try {
        if (discard) sessionStorage.removeItem(key);
        const cached = sessionStorage.getItem(key);
        if (cached) {
          const pending = JSON.parse(cached);
          const local = parser.current(pending.progress);
          if (!equal(local, remote)) {
            data = local;
            dirty = true;
            stale = pending.revision !== payload.revision;
          } else sessionStorage.removeItem(key);
        }
      } catch { /* Invalid local data never overwrites the database. */ }
      state.current = { data, dirty, loaded: true, conflict: stale, revision: payload.revision, key, sequence: state.current.sequence + 1 };
      setProgress(data); setWorkspace(payload.workspaceId); setLoaded(true); setConflict(stale);
      setStatus(stale ? "Changed in another tab" : dirty ? "Unsaved · Retry" : "Saved");
      setRestoreCount(n => n + 1);
    } catch { setStatus("Couldn’t load · Retry"); }
  }, [endpoint]);

  const flush = useCallback(async (): Promise<boolean> => {
    clearTimeout(timer.current);
    if (inflight.current) return inflight.current;
    if (!state.current.loaded || state.current.conflict) return false;
    inflight.current = (async () => {
      while (state.current.dirty) {
        const s = state.current;
        const sequence = s.sequence, revision = s.revision, data = s.data;
        setStatus("Saving");
        try {
          const response = await fetch(endpoint, {
            method: "PUT", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ revision, progress: serializer.current(data) }),
          });
          if (response.status === 409) {
            // A dropped response may hide a successful commit. Recognize that
            // exact saved snapshot instead of reporting a false conflict.
            const check = await fetch(endpoint, { cache: "no-store" });
            if (!check.ok) throw new Error();
            const remote = await check.json();
            if (equal(parser.current(remote.progress), data)) {
              s.revision = remote.revision;
            } else {
              s.conflict = true; setConflict(true); setStatus("Changed in another tab"); backup(); return false;
            }
          } else {
            if (!response.ok) throw new Error();
            s.revision = (await response.json()).revision;
          }
          if (s.sequence === sequence) {
            s.dirty = false;
            try { sessionStorage.removeItem(s.key); } catch { /* No storage permission. */ }
          } else backup();
        } catch { backup(); setStatus("Unsaved · Retry"); return false; }
      }
      setStatus("Saved");
      return true;
    })();
    try { return await inflight.current; } finally { inflight.current = null; }
  }, [endpoint, backup]);

  const update = useCallback((fn: (previous: T) => T) => {
    const s = state.current;
    if (!s.loaded || s.conflict) return;
    const next = fn(s.data);
    if (equal(next, s.data)) return;
    s.data = next; s.dirty = true; s.sequence++;
    setProgress(next); setStatus("Saving"); backup();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 450);
  }, [backup, flush]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const hide = () => { if (document.visibilityState === "hidden") void flush(); };
    const leave = (event: BeforeUnloadEvent) => { if (state.current.dirty) { backup(); event.preventDefault(); } };
    const online = () => { if (state.current.dirty) void flush(); else void load(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("beforeunload", leave);
    window.addEventListener("online", online);
    return () => {
      clearTimeout(timer.current); void flush();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("beforeunload", leave);
      window.removeEventListener("online", online);
    };
  }, [backup, flush, load]);

  const download = () => {
    const blob = new Blob([JSON.stringify(state.current.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "unsaved-practice.json"; a.click(); URL.revokeObjectURL(url);
  };
  return { progress, update, loaded, restoreCount, workspace, status, conflict, flush, load, download };
}
