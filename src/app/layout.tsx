import { origin, indexable } from "@/lib/seo";
import { Footer, hasResume } from "@/components/Resume";
import "./globals.css";
import { Header, BackToTop } from "@/components/ui";
import { localEnabled } from "@/lib/local";
// Refresh the Singapore copyright year without rendering every visit.
export const revalidate = 86400;
export const metadata = {
  metadataBase: origin ? new URL(origin) : null,
  title: "Sean Young",
  authors: [{ name: "Sean Young" }],
  robots: { index: indexable, follow: indexable },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en-SG"
      data-theme="dark"
      suppressHydrationWarning
    >
      {/* Extensions such as Grammarly add body attributes before hydration. */}
      <body id="top" suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch{}",
          }}
        />
        <a className="skipLink" href="#main">
          Skip to content
        </a>
        <Header resume={hasResume} local={localEnabled} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <BackToTop />
      </body>
    </html>
  );
}
