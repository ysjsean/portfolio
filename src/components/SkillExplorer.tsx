"use client";
import ArrowLink from "@/components/ArrowLink";
import { useState } from "react";
import { SkillTags } from "./SkillTags";

type Example = { name: string; href: string; tech: string[] };
export default function SkillExplorer({
  primary,
  examples,
}: {
  primary: string[];
  examples: Example[];
}) {
  const [active, setActive] = useState("");
  const matches = examples.filter((e) => e.tech.includes(active));
  return (
    <>
      <SkillTags
        items={primary}
        active={active}
        select={(name) => setActive(name === active ? "" : name)}
      />
      <div className="skillExamples" aria-live="polite">
        {active ? (
          <>
            <strong>{active} in practice</strong>
            {matches.map((e) => (
              <ArrowLink key={e.href} href={e.href}>
                {e.name}
              </ArrowLink>
            ))}
            {!matches.length && (
              <ArrowLink href="/resume">See résumé</ArrowLink>
            )}
          </>
        ) : (
          "Select a skill to see where I’ve used it."
        )}
      </div>
    </>
  );
}
