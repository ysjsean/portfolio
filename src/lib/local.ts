import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { starterEntries } from "./starter";
import { type Entry } from "./content";
export const localRoot = path.join(process.cwd(), ".local");
export const localEnabled =
  process.env.NODE_ENV === "development" && !process.env.VERCEL;
export function permitted(req: Request) {
  if (!localEnabled) return false;
  const host = req.headers.get("host");
  return (
    !!host &&
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) &&
    (req.method === "GET" ||
      (req.headers.get("origin") === "http://" + host &&
        req.headers.get("x-portfolio") === "local"))
  );
}
export async function readLocal(id: "draft" | "live"): Promise<Entry[]> {
  try {
    return JSON.parse(
      await readFile(path.join(localRoot, id + ".json"), "utf8"),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  if (id === "draft") return readLocal("live");
  return starterEntries();
}
export async function saveLocal(id: "draft" | "live", rows: Entry[]) {
  await mkdir(localRoot, { recursive: true });
  const file = path.join(localRoot, id + ".json"),
    temp = file + "." + crypto.randomUUID();
  await writeFile(temp, JSON.stringify(rows, null, 2));
  await rename(temp, file);
}
