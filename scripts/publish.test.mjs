import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { submit } from "./publish.mjs";

const project = { projectId: "prj_test", orgId: "team_test" };
process.env.PORTFOLIO_VERCEL_PROJECT_ID = project.projectId;
function fixture() {
  const rows = JSON.parse(readFileSync("src/data/seed.json", "utf8"));
  const files = new Map();
  for (const row of rows) {
    row.images = [];
  }
  const bytes = Buffer.from("test content");
  const key = createHash("sha256").update(bytes).digest("hex") + ".webp";
  const manifest = {};
  for (const name of [
    "/resume/Sean-Young.pdf",
    "/resume/page-1.png",
    "/resume/page-2.png",
    "/projects/arduino/tetris.mp4",
  ]) {
    const assetKey = key.split(".")[0] + "." + name.split(".").pop();
    manifest[name] = assetKey;
    files.set(assetKey, bytes);
  }
  files.set(key, bytes);
  rows[0].images = [{ path: key, alt: "Test", url: "signed-url" }];
  return {
    rows,
    files,
    db: {
      from: (table) => ({
        select: () => ({
          eq: (_, id) => {
            assert.equal(id, "live");
            return {
              single: async () => ({
                data:
                  table === "portfolio_files"
                    ? { files: manifest }
                    : { revision: 2, entries: structuredClone(rows) },
              }),
            };
          },
        }),
      }),
      storage: {
        from: () => ({
          download: async (name) =>
            files.has(name)
              ? { data: new Blob([files.get(name)]) }
              : { error: Error("missing") },
        }),
      },
    },
  };
}
test("rejects wrong project, stale revision, missing media and hidden entries", async () => {
  const { db, rows, files } = fixture();
  const never = () => assert.fail("Unexpected CLI call");
  await assert.rejects(
    submit(db, 2, { ...project, projectId: "prj_other" }, never),
    /linked/,
  );
  await assert.rejects(submit(db, 1, project, never), /changed/);
  files.clear();
  await assert.rejects(submit(db, 2, project, never), /missing/);
  rows[0].visible = false;
  await assert.rejects(submit(db, 2, project, never), /hidden/);
});
test("only the public snapshot reaches the CLI", async () => {
  const { db } = fixture();
  let directory;
  await submit(db, 2, project, (_, args, { cwd, env }) => {
    directory = cwd;
    assert.ok(args.includes("--prod") && args.includes(project.projectId));
    assert.equal(env.RESEND_API_KEY, undefined);
    assert.ok(existsSync(join(cwd, "src/app/admin/cloud/Login.tsx")));
    for (const name of [
      ".env.local",
      "src/app/api/local",
      ".local",
      "scripts/publish.mjs",
      "supabase",
    ])
      assert.ok(!existsSync(join(cwd, name)));
    assert.equal(
      JSON.parse(readFileSync(join(cwd, "vercel.json"), "utf8")).buildCommand,
      "npm run build",
    );
    const seed = readFileSync(join(cwd, "src/data/seed.json"), "utf8");
    assert.ok(!seed.includes("signed-url"));
    for (const name of [
      "resume/Sean-Young.pdf",
      "resume/page-2.png",
      "projects/arduino/tetris.mp4",
    ])
      assert.equal(
        readFileSync(join(cwd, "public", name), "utf8"),
        "test content",
      );
    assert.ok(
      existsSync(join(cwd, "public", JSON.parse(seed)[0].images[0].path)),
    );
  });
  assert.ok(directory && !existsSync(directory));
});

test("rejects corrupted release assets and paths outside the static directories", async () => {
  const { db, files } = fixture();
  const never = () => assert.fail("Unexpected CLI call");
  const pdf = Array.from(files.keys()).find((k) => k.endsWith(".pdf"));
  files.set(pdf, Buffer.from("corrupt"));
  await assert.rejects(submit(db, 2, project, never), /integrity/);
  const { validateFiles } = await import("./release-files.mjs");
  const manifest = (
    await db.from("portfolio_files").select().eq("id", "live").single()
  ).data.files;
  assert.throws(
    () => validateFiles({ ...manifest, "/resume/../../.env": pdf }),
    /path/,
  );
});
