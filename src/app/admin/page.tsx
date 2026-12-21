import "./editor.css";
import { notFound } from "next/navigation";
import { localEnabled, readLocal } from "@/lib/local";
import Editor from "@/components/Editor";
export const metadata = { title: "Local editor", robots: { index: false } };
export default async function Admin() {
  if (!localEnabled) notFound();
  return <Editor initial={await readLocal("draft")} />;
}
