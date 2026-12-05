import { getOpenAIClient } from "@/lib/openai";
import { pronunciations } from "@/lib/french/pronounce";
import { courseSpeakables } from "@/lib/french/pronounce-course";
import { SPEECH } from "@/lib/french/speech";
export const maxDuration = 30;

/**
 * GET /api/french/say?k=<key>: the generated voice for a course phrase that has no human
 * recording. Only keys the manifest marks as generated are spoken, and always in the course's
 * own wording, so the key cannot be used to make arbitrary audio. The CDN keeps each clip for a
 * year, so each phrase is generated about once.
 */
let spoken: Map<string, string> | undefined;
const recent: number[] = [];
const RATE_LIMIT = 30;
const WINDOW_MS = 60_000;

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("k") ?? "";
  spoken ??= courseSpeakables();
  const text = spoken.get(key);
  if (!text || pronunciations[key] !== "") return Response.json({ error: "Not a course phrase." }, { status: 404 });

  const now = Date.now();
  while (recent.length && now - recent[0] > WINDOW_MS) recent.shift();
  if (recent.length >= RATE_LIMIT) return Response.json({ error: "Too many new phrases at once." }, { status: 429, headers: { "Cache-Control": "no-store" } });
  recent.push(now);

  try {
    const speech = await getOpenAIClient().audio.speech.create({ ...SPEECH, input: text }, { timeout: 25_000 });
    return new Response(await speech.arrayBuffer(), {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
    });
  } catch {
    return Response.json({ error: "The voice is unavailable right now." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
