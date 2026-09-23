import { handbookMarkdown } from "@/lib/certification/handbook";
import { trackHandbookMarkdown } from "@/lib/certification/track-handbook";
import { trackFromRequest } from "@/lib/certification/tracks";
export async function GET(request: Request) {
  const track = trackFromRequest(request);
  if (!track) return Response.json({ error: "Unknown certification." }, { status: 400 });
  const content = track.id === "aif" ? handbookMarkdown() : trackHandbookMarkdown(track);
  const name = track.id === "aif" ? "aws-ai-practitioner-two-week-guide.md" : "aws-solutions-architect-associate-study-guide.md";
  return new Response(content, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Disposition": `attachment; filename=${name}` } });
}
