import OpenAI from "openai";

let client: OpenAI | undefined;

export function getCoachModel(): string {
  return process.env.OPENAI_COACH_MODEL?.trim() || "gpt-5.6-terra";
}

/** Lazily constructs one server-side client and never exposes or logs its key. */
export function getOpenAIClient(): OpenAI {
  if (client) return client;
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured.");
  client = new OpenAI({ apiKey });
  return client;
}
