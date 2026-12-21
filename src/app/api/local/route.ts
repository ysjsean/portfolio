import { permitted, readLocal, saveLocal } from "@/lib/local";
import { kinds, type Entry } from "@/lib/content";
export async function GET(req: Request) {
  if (!permitted(req)) return new Response(null, { status: 403 });
  return Response.json(await readLocal("draft"), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  if (!permitted(req)) return new Response(null, { status: 403 });
  const { rows, publish }: { rows: Entry[]; publish: boolean } =
    await req.json();
  if (
    !Array.isArray(rows) ||
    rows.some(
      (r) =>
        !kinds.includes(r.kind) ||
        !/^[a-z0-9-]+$/.test(r.slug) ||
        !r.name.trim() ||
        !Array.isArray(r.images) ||
        !Array.isArray(r.tech),
    ) ||
    new Set(rows.map((r) => r.slug)).size !== rows.length
  )
    return new Response(
      "Each entry needs a title and a unique lowercase slug.",
      { status: 400 },
    );
  if (
    publish &&
    rows.some((r) => r.visible && r.images.some((i) => !i.alt.trim()))
  )
    return new Response("Add alt text to each image before publishing.", {
      status: 400,
    });
  await saveLocal("draft", rows);
  if (publish)
    await saveLocal(
      "live",
      rows.filter((r) => r.visible),
    );
  return Response.json({ ok: true });
}
