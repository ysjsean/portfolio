import { permitted } from "@/lib/local";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";

let deploying = false;
export async function POST(req: Request) {
  if (!permitted(req)) return new Response(null, { status: 403 });
  const projectId = process.env.PORTFOLIO_VERCEL_PROJECT_ID?.trim();
  if (!projectId)
    return new Response("Publishing is disabled.", { status: 403 });
  const token = req.headers
    .get("authorization")
    ?.match(/^Bearer ([\w.-]+)$/)?.[1];
  if (!token) return new Response("Sign in again.", { status: 401 });
  const revision = (await req.json().catch(() => null))?.revision;
  if (!Number.isSafeInteger(revision) || revision < 1)
    return new Response("Invalid revision.", { status: 400 });
  if (deploying)
    return new Response("Another build is being submitted.", { status: 409 });
  deploying = true;
  try {
    const link = JSON.parse(
      await readFile(".vercel/project.json", "utf8").catch(() => "{}"),
    );
    if (!link.orgId || link.projectId !== projectId)
      return new Response("Check the Vercel project link.", { status: 409 });
    const code = await new Promise<number | null>((resolve, reject) => {
      const child = spawn(process.execPath, ["scripts/publish.mjs"], {
        stdio: ["pipe", "ignore", "ignore"],
        windowsHide: true,
        timeout: 300000,
      });
      child.on("error", reject);
      child.stdin.on("error", reject);
      child.on("close", resolve);
      child.stdin.end(JSON.stringify({ token, revision }));
    });
    if (code === 3)
      return new Response("Sign in again with an approved account.", {
        status: 403,
      });
    if (code !== 0) throw Error();
    return new Response(null, { status: 202 });
  } catch {
    return new Response(
      "Check the live revision, local media and Vercel login.",
      { status: 502 },
    );
  } finally {
    deploying = false;
  }
}
