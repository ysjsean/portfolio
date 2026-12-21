"use client";
import { useEffect, useRef } from "react";
import type { Entry } from "@/lib/content";
import { Gallery, RichText } from "./content";
export default function Engagement({
  entry,
  expanded,
}: {
  entry: Entry;
  expanded: boolean;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function openTarget() {
      const el = ref.current;
      if (el && location.hash === "#" + el.id) {
        el.open = true;
        el.scrollIntoView({ block: "start" });
      }
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);
  return (
    <details className="engagement" id={entry.slug} ref={ref} open={expanded}>
      <summary>
        <span>
          <strong>{entry.name}</strong>
          <span>{entry.role || entry.category}</span>
        </span>
        <span>{entry.schedule}</span>
      </summary>
      <div className="volunteer">
        <div>
          <p>{entry.description}</p>
          <RichText html={entry.body} />
        </div>
        <Gallery images={entry.images} />
      </div>
    </details>
  );
}
