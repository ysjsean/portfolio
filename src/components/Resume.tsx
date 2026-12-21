import Link from "@/components/SiteLink";
import { Logo } from "./Logo";
import { existsSync } from "node:fs";
export const pdf = "/resume/Sean-Young.pdf";
export const hasResume = existsSync(process.cwd() + "/public" + pdf);
export function ResumeLinks() {
  return hasResume ? (
    <div className="resumeLinks">
      <Link href="/resume">Preview résumé</Link>
      <a href={pdf} download="Sean-Young.pdf">
        Download PDF ↓
      </a>
    </div>
  ) : null;
}
export function Footer() {
  const year = new Intl.DateTimeFormat("en-SG", {
    year: "numeric",
    timeZone: "Asia/Singapore",
  }).format(new Date());
  return (
    <footer className="siteFooter" id="contact">
      <div className="signature">
        <Link href="/" className="mark" aria-label="Sean Young home">
          <Logo />
        </Link>
        <div>
          <strong>Sean Young</strong>
          <p>Software engineer · Singapore</p>
          <p>© {year} Sean Young</p>
        </div>
      </div>
      <div>
        <small>Connect</small>
        <div className="social">
          <a href="mailto:seanyoungsongjie@gmail.com">Email ↗</a>
          <a href="https://github.com/ysjsean">GitHub ↗</a>
          <a href="https://www.linkedin.com/in/ysjsean">LinkedIn ↗</a>
        </div>
      </div>
      {hasResume && (
        <div>
          <small>Résumé</small>
          <ResumeLinks />
        </div>
      )}
    </footer>
  );
}
