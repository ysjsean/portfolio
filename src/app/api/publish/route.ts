import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const hook = process.env.PORTFOLIO_DEPLOY_HOOK?.trim();
  if (!hook || process.env.VERCEL_ENV === "preview")
    return new Response("Online publishing is disabled.", { status: 403 });
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer ([\w.-]+)$/)?.[1];
  if (!token) return new Response("Sign in again.", { status: 401 });
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    request.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return new Response(null, { status: 403 });
  const revision = (await request.json().catch(() => null))?.revision;
  if (!Number.isSafeInteger(revision) || revision < 1)
    return new Response("Invalid revision.", { status: 400 });

  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      accessToken: async () => token,
      global: {
        fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }),
      },
    },
  );
  const access = await db.rpc("is_editor");
  if (access.error || access.data !== true)
    return new Response("Sign in again with an approved editor account.", {
      status: 403,
    });
  const live = await db
    .from("portfolio")
    .select("revision")
    .eq("id", "live")
    .single();
  if (live.error || live.data.revision !== revision)
    return new Response(
      "The published snapshot changed. Refresh before publishing.",
      { status: 409 },
    );
  try {
    if (
      /^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\/prj_[\w-]+\/[\w-]+$/.test(
        hook,
      )
    ) {
      const result = await fetch(hook, {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
      if (result.ok && (await result.json()).job?.id)
        return new Response(null, { status: 202 });
    }
  } catch {
    // Keep the private hook URL out of browser errors.
  }
  return new Response("Check the deployment status in Vercel.", {
    status: 502,
  });
}
