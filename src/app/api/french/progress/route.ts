import { getDb } from "@/lib/db";
import { frenchWorkspaceId } from "@/lib/workspace";
import { z } from "zod";
import { isSameOrigin } from "@/lib/certification/request";
import { frenchProgressSchema } from "@/lib/french/progress";
export const dynamic = "force-dynamic";

const FRENCH_PROGRESS_LIMIT = 200_000;

export async function GET() {
  try {
    const rows = await getDb()`SELECT progress, revision FROM ai_cert_progress WHERE client_id=${frenchWorkspaceId}`;
    return Response.json({ progress: rows[0]?.progress ?? null, revision: rows[0]?.revision ?? 0, workspaceId: frenchWorkspaceId },
      { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Saved progress is unavailable. Please retry." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Please use your practice workspace." }, { status: 403 });
  const raw = await request.text();
  if (raw.length > FRENCH_PROGRESS_LIMIT) return Response.json({ error: "This progress is too large to save." }, { status: 413 });
  let input: unknown;
  try { input = JSON.parse(raw); } catch { return Response.json({ error: "Could not save this progress." }, { status: 400 }); }
  const body = z.object({ revision: z.number().int().nonnegative(), progress: frenchProgressSchema }).safeParse(input);
  if (!body.success) return Response.json({ error: "Could not save this progress." }, { status: 400 });
  const { progress, revision } = body.data;
  try {
    const sql = getDb();
    const rows = await sql`
      INSERT INTO ai_cert_progress (client_id, progress, revision)
      SELECT ${frenchWorkspaceId}, ${sql.json(progress)}, 1
      WHERE ${revision}::int=0 OR EXISTS (SELECT 1 FROM ai_cert_progress WHERE client_id=${frenchWorkspaceId})
      ON CONFLICT (client_id) DO UPDATE SET progress=EXCLUDED.progress, revision=ai_cert_progress.revision+1, updated_at=now()
      WHERE ai_cert_progress.revision=${revision}
      RETURNING revision`;
    if (!rows.length) return Response.json({ error: "Progress changed in another tab. Reload the saved copy." }, { status: 409 });
    return Response.json({ saved: true, revision: rows[0].revision });
  } catch {
    return Response.json({ error: "Progress was not saved. Please retry." }, { status: 503 });
  }
}
