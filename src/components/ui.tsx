"use client";
import Link from "@/components/SiteLink";
import { Logo } from "./Logo";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
export function TimelineItem({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          el.dataset.state = "shown";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    if (el.getBoundingClientRect().top >= window.innerHeight * 0.92)
      el.dataset.state = "waiting";
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="timelineItem">
      {children}
    </div>
  );
}
export function Reveal({ children }: { children: ReactNode }) {
  return <div className="revealBlock">{children}</div>;
}
export function Header({ local, resume }: { local: boolean; resume: boolean }) {
  const path = usePathname();
  const [open, set] = useState(false);
  const [dark, theme] = useState(true);
  useEffect(() => {
    theme(document.documentElement.dataset.theme === "dark");
  }, []);
  useEffect(() => {
    // Next skips automatic prefetch in development. Compile one public route
    // at a time after the initial page is usable. Never request editor routes.
    if (process.env.NODE_ENV !== "development" || !local) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const routes = ["/", "/about", "/projects", "/volunteering", "/contact"];
      if (resume) routes.push("/resume");
      // One visible project compiles the shared detail route for every slug.
      const project = document.querySelector<HTMLAnchorElement>(
        'main a.projectTitle[href^="/projects/"]',
      );
      if (project && !location.pathname.startsWith("/projects/"))
        routes.push(project.pathname);
      for (const route of routes) {
        if (controller.signal.aborted) return;
        if (route === location.pathname) continue;
        try {
          await fetch(route, {
            method: "HEAD",
            priority: "low",
            signal: controller.signal,
          });
        } catch {
          // Warm-up is optional. Normal navigation can retry the route.
          return;
        }
      }
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [local, resume]);
  useEffect(() => set(false), [path]);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <Link className="mark" href="/" aria-label="Sean Young home">
        <Logo />
      </Link>
      <button
        className="menu"
        aria-expanded={open}
        aria-controls="links"
        onClick={() => set(!open)}
      >
        {open ? "Close ×" : "Menu ☰"}
      </button>
      <nav id="links" className={open ? "open" : ""}>
        {Object.entries({
          "/": "Home",
          "/about": "About",
          "/projects": "Projects",
          "/volunteering": "Volunteering",

          "/contact": "Contact",
          ...(local ? { "/admin": "Editor" } : {}),
        }).map(([url, label]) => (
          <Link
            href={url}
            key={url}
            onClick={() => set(false)}
            aria-current={
              path === url || path.startsWith(url + "/") ? "page" : undefined
            }
          >
            {label}
            <svg
              className="inkOval"
              aria-hidden="true"
              viewBox="0 0 112 50"
              preserveAspectRatio="none"
            >
              <path
                pathLength="1"
                d="M73 5 C48 -2 4 7 3 26 C2 45 40 50 72 46 C113 41 122 12 82 6 Q72 4 64 6"
              />
            </svg>
          </Link>
        ))}
      </nav>
      {resume && (
        <Link href="/resume" className="resumeCta" onClick={() => set(false)}>
          Résumé <span aria-hidden="true">↗</span>
        </Link>
      )}
      <button
        aria-label="Dark mode"
        aria-pressed={dark}
        className="round"
        onClick={() => {
          const t = dark ? "light" : "dark";
          document.documentElement.dataset.theme = t;
          try {
            localStorage.setItem("theme", t);
          } catch {}
          theme(!dark);
        }}
      >
        {dark ? "☀" : "◐"}
      </button>
    </header>
  );
}
export function Tags({ items }: { items: string[] }) {
  return (
    <div className="row tags">
      {items.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
export function Heading({
  page = false,
  label,
  children,
}: {
  page?: boolean;
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <small>{label}</small>
      {page ? <h1 className="pageTitle">{children}</h1> : <h2>{children}</h2>}
    </div>
  );
}
export function Pager({
  index,
  count,
  change,
}: {
  index: number;
  count: number;
  change: (i: number, direction: number) => void;
}) {
  return count > 1 ? (
    <div className="photoArrows">
      <button
        className="round"
        aria-label="Previous image"
        onClick={() => change((index + count - 1) % count, -1)}
      >
        ←
      </button>
      <button
        className="round"
        aria-label="Next image"
        onClick={() => change((index + 1) % count, 1)}
      >
        →
      </button>
    </div>
  ) : null;
}
export function Dropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const reduced = useReducedMotion();
  const [open, set] = useState(false),
    ref = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="pick"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set(false);
          ref.current?.focus();
        }
        if (["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          let buttons = [...e.currentTarget.querySelectorAll("button")];
          buttons
            .at(
              (buttons.indexOf(e.target as HTMLButtonElement) +
                (e.key === "ArrowDown" ? 1 : -1)) %
                buttons.length,
            )
            ?.focus();
        }
      }}
    >
      <button ref={ref} aria-expanded={open} onClick={() => set(!open)}>
        <span>{value || label}</span>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: -9, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 460,
            damping: 18,
            mass: 0.8,
            opacity: { duration: 0.13 },
          }}
        >
          {["", ...options].map((o) => (
            <button
              key={o}
              aria-pressed={value === o}
              onClick={() => {
                onChange(o);
                set(false);
                ref.current?.focus();
              }}
            >
              {o || label}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const sync = () => setVisible(window.scrollY > 400);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  return visible ? (
    <button
      className="backTop"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0 })}
    >
      ↑
    </button>
  ) : null;
}
