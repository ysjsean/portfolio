import Link from "@/components/SiteLink";
import type { ReactNode } from "react";

export default function ArrowLink({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  // Let the browser resolve cross-page fragments as the destination HTML loads.
  const Anchor = href.startsWith("/") && href.includes("#") ? "a" : Link;
  return (
    <Anchor href={href} className={primary ? "arrowLink cta" : "arrowLink"}>
      <span>{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 10h15m-6-6 6 6-6 6" />
      </svg>
    </Anchor>
  );
}
