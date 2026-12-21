import { pdf, hasResume } from "@/components/Resume";
import { notFound } from "next/navigation";
import { readdirSync } from "node:fs";
export const metadata = { title: "Résumé", robots: { index: false } };
export default function Resume() {
  if (!hasResume) notFound();
  const pages = readdirSync("public/resume")
    .filter((f) => /^page-\d+\.png$/.test(f))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return (
    <div className="resumePage">
      <div className="resumeBar">
        <h1>Résumé</h1>
        <div className="row">
          <a href={pdf} target="_blank" rel="noopener">
            Open PDF ↗
          </a>
          <a className="cta" href={pdf} download="Sean-Young.pdf">
            Download PDF ↓
          </a>
        </div>
      </div>
      {pages.map((file, i) => (
        <img
          key={file}
          alt={
            "Sean Young’s résumé, page " +
            (i + 1) +
            " of " +
            pages.length +
            ". Open the PDF above for selectable text."
          }
          src={"/resume/" + file}
          width={1369}
          height={1937}
        />
      ))}
    </div>
  );
}
