import { getDb } from "@/lib/db";
import { workspaceId } from "@/lib/workspace";
import { trackFromRequest } from "@/lib/certification/tracks";
import { z } from "zod";
import { isSameOrigin } from "@/lib/certification/request";
import { compactProgress, expandProgress } from '@/lib/certification/progress-storage';
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const track = trackFromRequest(request);
  if (!track) return Response.json({ error: "Unknown certification." }, { status: 400 });
  try {
    const rows = await getDb()`SELECT progress, revision FROM ai_cert_progress WHERE client_id=${workspaceId(track.id)}`;
    return Response.json({ progress: rows[0]?.progress ?? null, revision: rows[0]?.revision ?? 0, workspaceId: workspaceId(track.id) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Saved progress is unavailable. Please retry." }, { status: 503 });
  }
}
export async function PUT(request: Request) {
  const track = trackFromRequest(request);
  if (!track) return Response.json({ error: "Unknown certification." }, { status: 400 });
  const { progressSchema } = track.state;
  if (!isSameOrigin(request)) return Response.json({ error: "Please use your practice workspace." }, { status: 403 });
  const raw = await request.text();
  if (raw.length > 4_000_000) return Response.json({ error: "This practice history is too large." }, { status: 413 });
  try {
    const input=JSON.parse(raw);
    const body = z.object({ revision: z.number().int().nonnegative(), progress: progressSchema }).safeParse({...input,progress:expandProgress(input.progress)});
    if (!body.success) return Response.json({ error: "Could not save this practice session." }, { status: 400 });
    const { progress, revision } = body.data;
    const sql = getDb();
    const rows = await sql`
      INSERT INTO ai_cert_progress (client_id, progress, revision)
      SELECT ${workspaceId(track.id)}, ${sql.json(compactProgress(progress) as Parameters<typeof sql.json>[0])}, 1
      WHERE ${revision}::int=0 OR EXISTS (SELECT 1 FROM ai_cert_progress WHERE client_id=${workspaceId(track.id)})
      ON CONFLICT (client_id) DO UPDATE SET progress=EXCLUDED.progress, revision=ai_cert_progress.revision+1, updated_at=now()
      WHERE ai_cert_progress.revision=${revision}
      RETURNING revision`;
    if (!rows.length) return Response.json({ error: "Progress changed in another tab. Reload the saved copy." }, { status: 409 });
    return Response.json({ saved: true, revision: rows[0].revision });
  } catch {
    return Response.json({ error: "Progress was not saved. Please retry." }, { status: 503 });
  }
}
