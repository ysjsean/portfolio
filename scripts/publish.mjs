import { createClient } from "@supabase/supabase-js";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { prepare } from "./snapshot.mjs";

export async function submit(db, revision, project, run = execFileSync) {
  const id = process.env.PORTFOLIO_VERCEL_PROJECT_ID?.trim();
  if (
    !/^prj_[a-zA-Z0-9]+$/.test(id ?? "") ||
    project.projectId !== id ||
    !project.orgId
  )
    throw Error("Check the linked Vercel project.");
  const out = mkdtempSync(join(tmpdir(), "portfolio-release-"));
  try {
    await prepare(db, revision, out);
    mkdirSync(join(out, ".vercel"));
    writeFileSync(
      join(out, ".vercel/project.json"),
      JSON.stringify({ orgId: project.orgId, projectId: id }),
    );
    const latest = await db
      .from("portfolio")
      .select("revision")
      .eq("id", "live")
      .single();
    if (latest.error || latest.data?.revision !== revision)
      throw Error("Snapshot changed.");
    const cli = resolve(".local/publisher/node_modules/vercel/dist/vc.js");
    const env = Object.fromEntries(
      Object.entries(process.env).filter(([name]) =>
        /^(path|home|userprofile|appdata|localappdata|systemroot|temp|tmp|comspec|pathext|windir|homedrive|homepath|xdg_config_home)$/i.test(
          name,
        ),
      ),
    );
    run(
      process.execPath,
      [cli, "deploy", "--project", id, "--prod", "--yes", "--no-wait"],
      {
        cwd: out,
        env: { ...env, CI: "1", VERCEL_TELEMETRY_DISABLED: "1" },
        stdio: "pipe",
        timeout: 180000,
        windowsHide: true,
      },
    );
  } finally {
    rmSync(out, { recursive: true, force: true, maxRetries: 3 });
  }
}
if (import.meta.main) {
  let request = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) request += chunk;
  const { token, revision } = JSON.parse(request);
  if (!token || !Number.isSafeInteger(revision) || revision < 1)
    throw Error("Invalid request");
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      accessToken: async () => token,
    },
  );
  const access = await db.rpc("is_editor");
  if (access.error || access.data !== true) process.exit(3);
  const project = JSON.parse(readFileSync(".vercel/project.json", "utf8"));
  await submit(db, revision, project);
}
