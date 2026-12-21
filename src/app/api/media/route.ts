import { localRoot, permitted } from "@/lib/local";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
const folder = path.join(localRoot, "media");
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!permitted(req) || !/^[-a-f0-9]{36}$/.test(id))
    return new Response(null, { status: 404 });
  try {
    return new Response(
      new Uint8Array(await readFile(path.join(folder, id + ".webp"))),
      {
        headers: {
          "Content-Type": "image/webp",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private,max-age=3600",
        },
      },
    );
  } catch {
    return new Response(null, { status: 404 });
  }
}
export async function POST(req: Request) {
  if (!permitted(req)) return new Response(null, { status: 403 });
  const data = Buffer.from(await req.arrayBuffer());
  if (
    data.length > 2097152 ||
    data.toString("ascii", 0, 4) !== "RIFF" ||
    data.toString("ascii", 8, 12) !== "WEBP"
  )
    return new Response("Use a WebP under 2 MB.", { status: 400 });
  await mkdir(folder, { recursive: true });
  const id = crypto.randomUUID();
  await writeFile(path.join(folder, id + ".webp"), data);
  return Response.json({ path: "/api/media?id=" + id });
}
