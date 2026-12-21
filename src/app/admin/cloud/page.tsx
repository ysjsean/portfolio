import "../editor.css";
import { notFound, redirect } from "next/navigation";
import { localEnabled } from "@/lib/local";
import { configured } from "@/lib/supabase";
import Login from "./Login";
export const metadata = { title: "Cloud editor", robots: { index: false } };
export default function CloudAdmin() {
  if (!localEnabled) redirect("/admin");
  if (!configured) notFound();
  return (
    <Login deploy={Boolean(process.env.PORTFOLIO_VERCEL_PROJECT_ID?.trim())} />
  );
}
