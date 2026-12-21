import "../editor.css";
import { notFound } from "next/navigation";
import { localEnabled } from "@/lib/local";
import Login from "./Login";
export const metadata = { title: "Cloud editor", robots: { index: false } };
export default function CloudAdmin() {
  if (!localEnabled) notFound();
  return (
    <Login deploy={Boolean(process.env.PORTFOLIO_VERCEL_PROJECT_ID?.trim())} />
  );
}
