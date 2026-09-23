import { getOpenAIClient } from "@/lib/openai";
import { checkDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  let coach = false;
  let storage = false;

  try {
    getOpenAIClient();
    coach = true;
  } catch {}

  try {
    await checkDatabase();
    storage = true;
  } catch {}

  return Response.json(
    { ready: storage, coach, storage },
    { status: storage ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
