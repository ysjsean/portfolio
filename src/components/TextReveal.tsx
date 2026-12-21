"use client";
import { useEffect, useMemo, useState } from "react";
type Props = { text: string; effect: "decode" | "type" };

export default function TextReveal({ text, effect }: Props) {
  if (effect === "type") return <RotatingTitle key={text} text={text} />;
  const letters = Array.from(text);
  const step = Math.min(65, 650 / letters.length);
  return (
    <span className={"textReveal " + effect}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {letters.map((letter, i) => {
          if (/\s/.test(letter)) return letter;
          const delay = i * step;

          return (
            <span
              key={i}
              className="revealGlyph"
              style={{ animationDelay: delay + "ms" }}
            >
              {letter}

              <span
                className="cipher"
                data-a={"X7K3R9Z2A5"[i % 10]}
                data-b={"42N8VQ0W6T"[i % 10]}
                data-c={"F5H9J3S6P8"[i % 10]}
                style={{ animationDelay: delay + "ms" }}
              />
            </span>
          );
        })}
      </span>
    </span>
  );
}

const typeMs = 42;
const holdMs = 2700;

function RotatingTitle({ text }: { text: string }) {
  const roles = useMemo(
    () =>
      text
        .split(/\s+&\s+|\s*\|\s*/)
        .filter(Boolean)
        .map((role) => role.charAt(0).toUpperCase() + role.slice(1)),
    [text],
  );
  const [current, setCurrent] = useState<string | null>(null);
  const first = Array.from(roles[0] ?? "");

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number,
      index = 0,
      count = first.length,
      erase = true;
    function tick() {
      if (!document.hidden) {
        const letters = Array.from(roles[index]);
        count += erase ? -1 : 1;
        setCurrent(letters.slice(0, count).join(""));
        if (count === letters.length) {
          erase = true;
          timer = window.setTimeout(tick, holdMs);
          return;
        }
        if (count === 0) {
          index = (index + 1) % roles.length;
          erase = false;
        }
      }
      timer = window.setTimeout(tick, count === 0 ? 120 : erase ? 26 : typeMs);
    }
    function start() {
      window.clearTimeout(timer);
      if (!media.matches && roles.length > 1)
        timer = window.setTimeout(tick, holdMs + count * typeMs);
    }
    start();
    media.addEventListener("change", start);
    return () => {
      window.clearTimeout(timer);
      media.removeEventListener("change", start);
    };
  }, [roles, first.length]);
  return (
    <span className="rotatingTitle">
      <span className="roleStatic">{text}</span>
      {roles.map((role, i) => (
        <span className="roleMeasure" key={i} aria-hidden>
          {role}
        </span>
      ))}
      <span aria-hidden className="roleLive">
        {/* CSS starts the first pass at first paint, before hydration. */}
        {current ??
          first.map((letter, i) => (
            <span
              key={i}
              className="roleLetter"
              style={{
                animationDelay: i * typeMs + "ms",
                animationDuration: typeMs + "ms",
              }}
            >
              {letter}
            </span>
          ))}
      </span>
    </span>
  );
}
