"use client";
import { useState } from "react";
import { FiLock } from "react-icons/fi";
import Editor from "@/components/Editor";
import { connect, load, type Db } from "@/lib/supabase";

export default function Login({ deploy }: { deploy: boolean }) {
  const [session, setSession] = useState<{
    db: Db;
    draft: NonNullable<Awaited<ReturnType<typeof load>>>;
  }>();
  const [status, show] = useState("");
  const [busy, setBusy] = useState(false);
  if (session)
    return (
      <Editor
        deploy={deploy}
        initial={session.draft.rows}
        cloud={session.db}
        revision={session.draft.revision}
        logout={() => {
          setSession(undefined);
          show("");
          void session.db.auth.signOut({ scope: "local" });
        }}
      />
    );
  return (
    <div className="studio edLogin">
      <form
        aria-labelledby="editor-title"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setBusy(true);
          show("");
          let db: Db | undefined;
          try {
            db = connect(true);
            const { error } = await db.auth.signInWithPassword({
              email: String(form.get("email")).trim(),
              password: String(form.get("password")),
            });
            if (error) throw Error(error.message);
            const access = await db.rpc("is_editor");
            if (access.error || !access.data)
              throw Error(
                "This account has no editor access. Check the schema and editor list.",
              );
            const draft = await load(db, "draft");
            if (!draft) throw Error("Run the initial portfolio import first.");
            setSession({ db, draft });
          } catch (err) {
            if (db) await db.auth.signOut({ scope: "local" });
            show(
              err instanceof Error
                ? err.message
                : "Could not load the cloud draft.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <div>
          <div className="edLocal">
            <FiLock aria-hidden="true" /> Private workspace
          </div>
          <h1 id="editor-title">Portfolio editor</h1>
        </div>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <button className="edPrimary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <output role="status">{status}</output>
      </form>
    </div>
  );
}
