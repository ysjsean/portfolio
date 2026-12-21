import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { verifiedDownload, downloadFiles } from "./release-files.mjs";

export async function fetchSnapshot(db, expected) {
  const { data, error } = await db
    .from("portfolio")
    .select("entries,revision")
    .eq("id", "live")
    .single();
  if (error) throw error;
  if (expected !== undefined && data.revision !== expected)
    throw Error("Snapshot changed.");
  const entries = data.entries;
  if (!entries?.length) throw Error("No visible entries.");
  const photos = new Set();
  for (const entry of entries) {
    if (entry.visible !== true) throw Error("Unexpected hidden entry.");
    for (const image of entry.images) {
      const name = image.path;
      if (!/^[a-f0-9]{64}\.(webp|jpg|png)$/.test(name))
        throw Error("Invalid storage key.");
      image.path = "/media/" + name;
      delete image.url;
      photos.add(name);
    }
  }
  const assets = new Map();
  const queue = Array.from(photos);
  const storage = db.storage.from("portfolio-media");
  async function worker() {
    while (queue.length) {
      const key = queue.pop();
      assets.set("/media/" + key, await verifiedDownload(storage, key));
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  for (const [path, bytes] of await downloadFiles(db, entries))
    assets.set(path, bytes);
  return { entries, assets, revision: data.revision };
}

export function writeAssets(root, assets) {
  const files = new Map();
  for (const [path, bytes] of assets) {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
    files.set(path, target);
  }
  return files;
}

export async function prepare(db, expected, output) {
  const { entries, assets } = await fetchSnapshot(db, expected);
  if (!output) mkdirSync(".archive", { recursive: true });
  const files = writeAssets(
    output ? join(output, "public") : mkdtempSync(".archive/cloud-"),
    assets,
  );
  const { prepareHosting } = await import("./prepare-hosting.mjs");
  return prepareHosting("Supabase", entries, files, output);
}
