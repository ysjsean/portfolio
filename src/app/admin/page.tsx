import "./editor.css";
import { localEnabled, readLocal } from "@/lib/local";
import Login from "./cloud/Login";
import { configured } from "@/lib/supabase";
import { notFound } from "next/navigation";
import Editor from "@/components/Editor";
export const metadata = {
  title: "Portfolio editor",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  if (!localEnabled) {
    if (!configured || process.env.VERCEL_ENV === "preview") notFound();
    return (
      <Login deploy={Boolean(process.env.PORTFOLIO_DEPLOY_HOOK?.trim())} />
    );
  }
  return <Editor initial={await readLocal("draft")} />;
}
