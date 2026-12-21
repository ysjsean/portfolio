import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../src/app/api/publish/route.ts";

test("only approved editors can queue a build of the live revision", async (t) => {
  process.env.VERCEL_ENV = "production";
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
  const hook = "https://api.vercel.com/v1/integrations/deploy/prj_test/test";
  process.env.PORTFOLIO_DEPLOY_HOOK = hook;
  let approved = false,
    calls = 0;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (String(url) === hook) {
      calls++;
      assert.equal(init.method, "POST");
      return Response.json({ job: { id: "test" } });
    }
    assert.equal(new Headers(init.headers).get("authorization"), "Bearer test");
    if (String(url).endsWith("/rpc/is_editor")) return Response.json(approved);
    assert.ok(String(url).includes("id=eq.live"));
    return Response.json({ revision: 7 });
  });
  const send = (revision, auth = true) =>
    POST(
      new Request("https://example.org/api/publish", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(auth ? { authorization: "Bearer test" } : {}),
        },
        body: JSON.stringify({ revision }),
      }),
    );
  assert.equal((await send(7, false)).status, 401);
  assert.equal((await send(7)).status, 403);
  approved = true;
  assert.equal((await send(6)).status, 409);
  assert.equal(calls, 0);
  assert.equal((await send(7)).status, 202);
  assert.equal(calls, 1);
  process.env.VERCEL_ENV = "preview";
  assert.equal((await send(7)).status, 403);
  assert.equal(calls, 1);
});
