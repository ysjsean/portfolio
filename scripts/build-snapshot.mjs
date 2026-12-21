import { createClient } from "@supabase/supabase-js";
import { writeFileSync } from "node:fs";
import { fetchSnapshot, writeAssets } from "./snapshot.mjs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
if (!url || !key?.startsWith("sb_publishable_"))
  throw Error("Set the project URL and publishable key before building.");
const db = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
const { entries, assets, revision } = await fetchSnapshot(db);
if (!process.argv.includes("--check")) {
  if (process.env.VERCEL !== "1")
    throw Error("Only hydrate a Vercel checkout. Use cloud:verify locally.");
  writeAssets("public", assets);
  writeFileSync("src/data/seed.json", JSON.stringify(entries, null, 2) + "\n");
}
console.log(
  "Verified published revision",
  revision,
  "with",
  entries.length,
  "entries and",
  assets.size,
  "Supabase assets.",
);
