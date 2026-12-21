import { existsSync } from "node:fs";
import { join } from "node:path";
import { initial } from "./content";

export function starterEntries() {
  return initial.map((entry) => ({
    ...entry,
    video:
      entry.video && existsSync(join(process.cwd(), "public", entry.video))
        ? entry.video
        : undefined,
    images: entry.images.filter((image) =>
      existsSync(join(process.cwd(), "public", image.path)),
    ),
  }));
}
