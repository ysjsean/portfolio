import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import {
  readFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
} from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const json = (f) => JSON.parse(readFileSync(f, "utf8"));
const mode = process.argv[2] || "check";
if (!["check", "import", "export"].includes(mode))
  throw Error("Use check, import or export.");

async function login() {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
  if (!process.stdin.isTTY) throw Error("Run from an interactive terminal.");
  let hidden = false;
  const output = new Writable({
    write(chunk, _, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  try {
    const email = (await rl.question("Editor email: ")).trim();
    process.stdout.write("Editor password (hidden): ");
    hidden = true;
    const password = await rl.question("");
    console.log();
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const access = await db.rpc("is_editor");
    if (access.error || !access.data) {
      await db.auth.signOut({ scope: "local" });
      throw Error(
        access.error?.message || "Account is not an approved editor.",
      );
    }
    return db;
  } finally {
    rl.close();
  }
}

function plan() {
  const live = json(
    existsSync(".local/live.json") ? ".local/live.json" : "src/data/seed.json",
  ).filter((r) => r.visible);
  const draft = existsSync(".local/draft.json")
    ? json(".local/draft.json")
    : structuredClone(live);
  const files = new Map();
  for (const rows of [draft, live]) {
    if (!rows.length || new Set(rows.map((e) => e.slug)).size !== rows.length)
      throw Error("Check missing entries or duplicate slugs.");
    for (const e of rows)
      for (const i of e.images) {
        if (rows === live && !i.alt?.trim())
          throw Error("Missing alt text in " + e.slug);
        const id = /^\/api\/media\?id=([a-f0-9-]{36})$/.exec(i.path);
        if (
          !id &&
          (!/^\/[\w./ -]+\.(png|webp|jpe?g)$/i.test(i.path) ||
            i.path.includes(".."))
        )
          throw Error("Invalid image path " + i.path);
        const file = id ? ".local/media/" + id[1] + ".webp" : "public" + i.path;
        const bytes = readFileSync(file);
        if (bytes.length > 15728640) throw Error("Oversized image " + file);
        const ext = file.split(".").pop().toLowerCase().replace("jpeg", "jpg");
        i.path = hash(bytes) + "." + ext;
        delete i.url;
        files.set(i.path, { bytes, contentType: types[ext] });
      }
  }
  console.log(
    draft.length,
    "draft entries,",
    live.length,
    "visible entries,",
    files.size,
    "distinct images,",
    (
      [...files.values()].reduce((n, x) => n + x.bytes.length, 0) / 1048576
    ).toFixed(2),
    "MiB",
  );
  return { draft, live, files };
}
async function migrate(db, { draft, live, files }) {
  const existing = await db.from("portfolio").select("id");
  if (existing.error) throw existing.error;
  if (existing.data.length)
    throw Error("Cloud content exists. Import cancelled.");
  console.log("Editor access verified. Uploading private images…");
  const storage = db.storage.from("portfolio-media");
  for (const [name, { bytes, contentType }] of files) {
    const { error } = await storage.upload(name, bytes, { contentType });
    if (error) {
      const old = await storage.download(name);
      if (
        old.error ||
        hash(Buffer.from(await old.data.arrayBuffer())) !== name.split(".")[0]
      )
        throw error;
    }
  }
  const result = await db.rpc("save_portfolio", {
    items: draft,
    expected: 0,
    publish: true,
    initial_live: live,
  });
  if (result.error) throw result.error;
  const saved = await db.from("portfolio").select("id,entries");
  if (saved.error) throw saved.error;
  for (const [id, expected] of Object.entries({ draft, live })) {
    const actual = saved.data.find((row) => row.id === id)?.entries;
    if (!isDeepStrictEqual(actual, expected))
      throw Error("Import committed but " + id + " did not match. Check the cloud editor before continuing.");
  }
  const inventory = await storage.list("", { limit: 1000 });
  if (inventory.error) throw inventory.error;
  const names = new Set(inventory.data.map((file) => file.name));
  if ([...files.keys()].some((name) => !names.has(name)))
    throw Error("Import committed but the storage listing is incomplete. Check the cloud editor.");
  console.log("Verified both snapshots and", files.size, "stored images.");
  console.log("Imported draft and live snapshot. No deployment was triggered.");
}
async function prepare(db) {
  const { data, error } = await db
    .from("portfolio")
    .select("entries")
    .eq("id", "live")
    .single();
  if (error) throw error;
  mkdirSync(".archive", { recursive: true });
  const dir = mkdtempSync(".archive/cloud-");
  const files = new Map();
  for (const entry of data.entries) {
    if (entry.visible !== true) throw Error("Unexpected hidden entry.");
    for (const image of entry.images) {
      const name = image.path;
      if (!/^[a-f0-9]{64}\.(webp|jpg|png)$/.test(name))
        throw Error("Invalid storage key.");
      image.path = "/media/" + name;
      delete image.url;
      if (files.has(image.path)) continue;
      const res = await db.storage.from("portfolio-media").download(name);
      if (res.error) throw res.error;
      const bytes = Buffer.from(await res.data.arrayBuffer());
      if (hash(bytes) !== name.split(".")[0])
        throw Error("Image integrity check failed.");
      const file = dir + "/" + name;
      writeFileSync(file, bytes);
      files.set(image.path, file);
    }
  }
  const { prepareHosting } = await import("./prepare-hosting.mjs");
  prepareHosting("Supabase", data.entries, files);
}
const local = mode === "export" ? null : plan();
if (mode !== "check") {
  const db = await login();
  try {
    if (local) await migrate(db, local);
    else await prepare(db);
  } finally {
    await db.auth.signOut({ scope: "local" });
  }
}
