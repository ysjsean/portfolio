import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

const mime = { png: "image/png", pdf: "application/pdf", mp4: "video/mp4" };
const resume = "/resume/Sean-Young.pdf";
const video = "/projects/arduino/tetris.mp4";
const page = /^\/resume\/page-[1-9]\d*\.png$/;
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");

export function validateFiles(files) {
  if (!files?.[resume] || !files[video] || !files["/resume/page-1.png"])
    throw Error("Incomplete release files.");
  for (const [path, key] of Object.entries(files)) {
    if (path !== resume && path !== video && !page.test(path))
      throw Error("Unexpected asset path.");
    if (
      !/^[a-f0-9]{64}\.(pdf|png|mp4)$/.test(key) ||
      !path.endsWith(key.slice(64))
    )
      throw Error("Unexpected asset key.");
  }
}

export async function verifiedDownload(storage, key) {
  const { data, error } = await storage.download(key);
  if (error) throw error;
  const bytes = Buffer.from(await data.arrayBuffer());
  if (!bytes.length || digest(bytes) !== key.slice(0, 64))
    throw Error("Asset integrity check failed.");
  return bytes;
}

export async function uploadFiles(db) {
  const storage = db.storage.from("portfolio-files");
  const files = {};
  const paths = [
    resume,
    video,
    ...readdirSync("public/resume")
      .map((n) => "/resume/" + n)
      .filter((n) => page.test(n)),
  ];
  for (const path of paths) {
    const bytes = readFileSync("public" + path);
    const ext = path.split(".").pop();
    if (!bytes.length || bytes.length > 52428800)
      throw Error("Empty or oversized file " + path);
    const key = digest(bytes) + "." + ext;
    files[path] = key;
    console.log("Uploading and verifying", path);
    const { error } = await storage.upload(key, bytes, {
      contentType: mime[ext],
      upsert: false,
    });
    if (error && !(await storage.exists(key)).data) throw error;
    await verifiedDownload(storage, key);
  }
  validateFiles(files);
  const result = await db
    .from("portfolio_files")
    .upsert({ id: "live", files })
    .select("files")
    .single();
  if (result.error) throw result.error;
  for (const path of paths)
    if (result.data.files[path] !== files[path])
      throw Error("File manifest did not match.");
  console.log(
    "Verified",
    paths.length,
    "release files. No deployment triggered.",
  );
}

export async function downloadFiles(db, entries) {
  const { data, error } = await db
    .from("portfolio_files")
    .select("files")
    .eq("id", "live")
    .single();
  if (error) throw error;
  validateFiles(data.files);
  const files = new Map();
  for (const [path, key] of Object.entries(data.files)) {
    if (path === video && !entries.some((e) => e.video === video)) continue;
    files.set(
      path,
      await verifiedDownload(db.storage.from("portfolio-files"), key),
    );
  }
  for (const entry of entries)
    if (entry.video && !files.has(entry.video))
      throw Error("Missing published video.");
  return files;
}
