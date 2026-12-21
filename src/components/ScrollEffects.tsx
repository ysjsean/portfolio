"use client";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { animate, useReducedMotion, useInView } from "motion/react";

export function useTimelineFill(ref: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const track = ref.current;
    if (!track || reduced) return;
    const items = Array.from(track.children) as HTMLElement[];
    if (!items.length) return;
    let frame = 0;
    function draw() {
      frame = 0;
      if (!track) return;
      const top = track.getBoundingClientRect().top;
      const points = items.map((item) => item.offsetTop);
      const start = parseFloat(
        getComputedStyle(track).getPropertyValue("--pin"),
      );
      const progress = window.innerHeight * 0.65 - top - start;
      const length = points[points.length - 1];
      track.style.setProperty("--length", length + "px");
      track.style.setProperty(
        "--fill",
        String(length ? Math.max(0, Math.min(1, progress / length)) : 0),
      );
      items.forEach((item, i) => {
        item.toggleAttribute("data-ahead", points[i] > progress);
        if (track.classList.contains("chapters") && i + 1 < points.length) {
          const span = points[i + 1] - points[i];
          item.style.setProperty(
            "--segment",
            100 *
              Math.max(
                0,
                Math.min(1, (progress - points[i]) / Math.max(1, span)),
              ) +
              "%",
          );
        }
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    observer.observe(document.body);
    items.forEach((item) => observer.observe(item));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    draw();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      items.forEach((item) => {
        item.removeAttribute("data-ahead");
        item.style.removeProperty("--segment");
      });
      track.style.removeProperty("--fill");
    };
  }, [ref, reduced]);
}

export function WorkTimeline({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useTimelineFill(ref);
  return (
    <div className="progressRail" ref={ref}>
      {children}
    </div>
  );
}

export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) {
      if (el) el.textContent = value;
      return;
    }
    const suffix = value.replace(/^\d+/, "");
    el.textContent = "0" + suffix;
    if (!visible) return;
    const controls = animate(0, parseInt(value, 10), {
      duration: 1.25,
      ease: "easeOut",
      onUpdate: (n) => {
        el.textContent = Math.round(n) + suffix;
      },
    });
    return () => controls.stop();
  }, [value, visible, reduced]);
  return (
    <>
      <span className="sr-only">{value}</span>
      <span className="countValue" aria-hidden ref={ref}>
        {value}
      </span>
    </>
  );
}
