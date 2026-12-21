import { bucket, type Db } from "./supabase";
export async function upload(file: File, cloud?: Db) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 15000000
  )
    throw Error("Choose a JPEG, PNG or WebP under 15 MB.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.82),
  );
  if (!blob) throw Error("Image conversion failed");
  if (cloud) {
    const hash = await crypto.subtle.digest(
      "SHA-256",
      await blob.arrayBuffer(),
    );
    const path =
      Array.from(new Uint8Array(hash), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("") + ".webp";
    const storage = cloud.storage.from(bucket);
    const { error } = await storage.upload(path, blob);
    if (error && !(await storage.exists(path)).data) throw Error(error.message);
    const result = await storage.createSignedUrl(path, 3600);
    if (result.error) throw Error(result.error.message);
    return { path, url: result.data.signedUrl, alt: "", caption: "" };
  }
  const response = await fetch("/api/media", {
    method: "POST",
    headers: { "x-portfolio": "local" },
    body: blob,
  });
  if (!response.ok) throw Error(await response.text());
  return { path: (await response.json()).path as string, alt: "", caption: "" };
}
