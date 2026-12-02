import { getCoachModel, getOpenAIClient } from "@/lib/openai";
import { isSameOrigin } from "@/lib/certification/request";
import { coachInstructions, coachRequestSchema } from "@/lib/french/coach";
export const maxDuration = 60;

/** One learner per installation, so one rolling window is enough. */
const recent: number[] = [];
const RATE_LIMIT = 8;
const WINDOW_MS = 60_000;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Please ask from your practice workspace." }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 120_000)
    return Response.json({ error: "Please shorten your message." }, { status: 413 });
  let input: unknown;
  try { input = await request.json(); } catch { return Response.json({ error: "Write a message for the coach." }, { status: 400 }); }
  const body = coachRequestSchema.safeParse(input);
  if (!body.success) return Response.json({ error: body.error.issues[0]?.message === "Pick a role-play scenario." ? "Pick a role-play scenario." : "Write a message of up to 2,000 characters." }, { status: 400 });

  const now = Date.now();
  while (recent.length && now - recent[0] > WINDOW_MS) recent.shift();
  if (recent.length >= RATE_LIMIT) return Response.json({ error: "Take a minute to work with the last answer, then ask again." }, { status: 429 });
  recent.push(now);

  try {
    const { history, message } = body.data;
    const response = await getOpenAIClient().responses.create({
      model: getCoachModel(),
      store: false,
      max_output_tokens: 1400,
      instructions: coachInstructions(body.data),
      input: [...history.map(turn => ({ role: turn.role, content: turn.content })), { role: "user" as const, content: message }],
    }, { timeout: 55_000 });
    if (!response.output_text?.trim()) throw new Error("Empty response");
    return Response.json({ text: response.output_text });
  } catch {
    return Response.json({ error: "The coach is unavailable right now. The voice-practice prompts below still work in ChatGPT or Gemini." }, { status: 503 });
  }
}
