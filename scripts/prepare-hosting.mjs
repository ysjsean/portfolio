import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

const projectArt = JSON.parse(
  readFileSync("src/data/project-art.json", "utf8"),
);
if (import.meta.main) {
  const snapshot = existsSync(".local/live.json")
    ? ".local/live.json"
    : "src/data/seed.json";
  const entries = JSON.parse(readFileSync(snapshot, "utf8")).filter(
    (e) => e.visible,
  );
  prepareHosting(snapshot, entries);
}
export function prepareHosting(snapshot, entries, files = new Map(), output) {
  function include(path) {
    if (
      !/^\/[a-zA-Z0-9_./ -]+\.(png|jpe?g|webp|svg|mp4|pdf)$/i.test(path) ||
      path.includes("..")
    )
      throw Error("Invalid asset path " + path);
    if (!files.has(path)) files.set(path, "public" + path);
  }
  for (const entry of entries) {
    if (entry.video) include(entry.video);
    for (const image of entry.images) {
      const local = /^\/api\/media\?id=([-a-f0-9]{36})$/.exec(image.path);
      if (local) {
        image.path = "/media/" + local[1] + ".webp";
        files.set(image.path, ".local" + image.path);
      } else if (!files.has(image.path)) include(image.path);
      delete image.url;
    }
  }
  // Publish only the artwork used by this snapshot, not every file in public.
  for (const entry of entries) {
    if (entry.kind !== "project" || entry.images.length) continue;
    const art = projectArt.includes(entry.slug) ? entry.slug : "timetable";
    include("/" + art + ".svg");
  }
  const localResume = !files.has("/resume/Sean-Young.pdf");
  for (const path of [
    "/social-preview.png",
    "/sean-young.svg",
    "/resume/Sean-Young.pdf",
    "/resume/page-1.png",
  ])
    include(path);
  for (const name of (localResume && existsSync("public/resume")
    ? readdirSync("public/resume")
    : []
  ).filter((n) => /^page-\d+\.png$/.test(n)))
    include("/resume/" + name);
  const missing = [...files.values()].filter((path) => !existsSync(path));
  if (missing.length) throw Error("Missing files: " + missing.join(", "));
  mkdirSync(".archive", { recursive: true });
  const out = output ?? mkdtempSync(".archive/hosting-");
  for (const path of [
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "postcss.config.mjs",
    "next.config.mjs",
    "src",
    "scripts/prepare-hosting.mjs",
  ])
    cpSync(path, join(out, path), {
      recursive: true,
      // Git exclusions do not apply to filesystem copies. Package source files
      // only, even if a developer stores local credentials under src.
      filter: (file) => {
        const name = file.replaceAll("\\", "/");
        if (name.startsWith("src/")) {
          if (name.split("/").some((part) => part.startsWith(".")))
            return false;
          if (name === "src/data/seed.json") return false;
          if (
            name === "src/app/icon.png" ||
            name === "src/data/project-art.json"
          )
            return true;
          if (!lstatSync(file).isDirectory() && !/\.(tsx?|css)$/.test(name))
            return false;
        }
        return ![
          "src/app/admin",
          "src/app/api/local",
          "src/app/api/media",
          "src/components/Editor.tsx",
        ].includes(name);
      },
    });
  // This standalone package already contains its verified snapshot.
  writeFileSync(
    join(out, "vercel.json"),
    JSON.stringify({ framework: "nextjs", buildCommand: "npm run build" }),
  );
  writeFileSync(
    join(out, "src/data/seed.json"),
    JSON.stringify(entries, null, 2) + "\n",
  );
  for (const [path, source] of files) {
    const target = join(out, "public", path);
    mkdirSync(dirname(target), { recursive: true });
    if (source !== target && resolve(source) !== resolve(target))
      copyFileSync(source, target);
  }
  console.log(
    out,
    snapshot,
    entries.length,
    "visible entries,",
    files.size,
    "assets. Review before publishing.",
  );
  return out;
}
