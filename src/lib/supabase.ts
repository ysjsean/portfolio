import { createClient } from "@supabase/supabase-js";
import type { Entry } from "./content";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(url && key);
export function connect(admin = false) {
  if (!url || !key) throw Error("Missing Supabase settings");
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: admin,
      detectSessionInUrl: false,
    },
  });
}
export type Db = ReturnType<typeof connect>;
export const bucket = "portfolio-media";
export function snapshot(rows: Entry[]) {
  return rows.map((row) => ({
    ...row,
    images: row.images.map(({ path, alt, caption }) => ({
      path,
      alt,
      caption,
    })),
  }));
}
export async function resolveImages(db: Db, rows: Entry[]) {
  const paths = [
    ...new Set(
      rows
        .flatMap((x) => x.images.map((i) => i.path))
        .filter((p) => !p.startsWith("/")),
    ),
  ];
  if (!paths.length) return rows;
  const { data, error } = await db.storage
    .from(bucket)
    .createSignedUrls(paths, 3600);
  if (error) throw error;
  if (data.some((x) => !x.signedUrl))
    throw Error("Unable to load a private image.");
  const urls = new Map(data.map((x) => [x.path, x.signedUrl]));
  return rows.map((r) => ({
    ...r,
    images: r.images.map((i) => ({ ...i, url: urls.get(i.path) ?? undefined })),
  }));
}
export async function load(db: Db, id: "draft" | "live") {
  const { data, error } = await db
    .from("portfolio")
    .select("entries,revision")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data
    ? {
        rows: await resolveImages(db, data.entries as Entry[]),
        revision: data.revision as number,
      }
    : null;
}
