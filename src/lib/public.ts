import { cleanEntry } from "./cleanEntry";
import { cache } from "react";
import { starterEntries } from "./starter";
import { type Kind } from "./content";
import { readLocal, localEnabled } from "./local";
const published = cache(async () =>
  (localEnabled ? await readLocal("live") : starterEntries()).map(cleanEntry),
);
export async function entries(kind: Kind) {
  return (await published()).filter((x) => x.visible && x.kind === kind);
}
