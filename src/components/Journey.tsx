"use client";
import { useTimelineFill } from "./ScrollEffects";
import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import type { Entry } from "@/lib/content";
import { EntryView } from "./content";
import { Heading } from "./ui";

function StoryCurve() {
  const d = "M30 0 C30 19 5 19 5 42 S55 63 55 80 C55 92 30 92 30 100";
  return (
    <svg
      className="storyCurve"
      viewBox="0 0 60 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
      strokeWidth="2"
    >
      <path d={d} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
      <path
        className="storyInk"
        d={d}
        stroke="var(--a)"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
export function Journey({ chapters }: { chapters: Entry[] }) {
  const track = useRef<HTMLOListElement>(null);
  useTimelineFill(track);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start 68%", "end 72%"],
  });
  const tilt = useTransform(scrollYProgress, [0, 1], [-3, 1]);
  const photo = chapters.find((e) => e.slug === "milestone15")?.images[0];
  if (!chapters.length) return null;
  return (
    <section className="journey" id="story" aria-label="My story">
      <div className="journeyLead">
        <Heading label="02 / My story">
          Still <em>becoming.</em>
        </Heading>
        <p>
          I went from ITE to NTU and back to ITE as a volunteer. Here’s what I
          took with me along the way.
        </p>
        {photo && (
          <motion.figure style={{ rotate: reduced ? 0 : tilt }}>
            <Image
              src={photo.url || photo.path}
              width={960}
              height={1280}
              sizes="(max-width: 760px) 75vw, 365px"
              alt={photo.alt}
              unoptimized={photo.path.startsWith("/api/")}
            />
            <figcaption>{photo.caption}</figcaption>
          </motion.figure>
        )}
      </div>
      <ol ref={track} className="chapters progressRail">
        {chapters.map((e, index) => (
          <li className="chapter" key={e.slug}>
            {index < chapters.length - 1 && <StoryCurve />}
            <motion.div
              onViewportEnter={(event) => {
                if (!event) return;
                const { target } = event;
                target
                  .querySelectorAll<HTMLElement>(".milestone li")
                  .forEach((point, i) =>
                    point.style.setProperty("--order", String(Math.min(i, 6))),
                  );
                target.parentElement?.classList.add("inView");
              }}
              initial={false}
              style={reduced ? {} : { opacity: 0.45, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ amount: 0.24, once: true }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            >
              <small>{e.category}</small>
              <EntryView
                entry={
                  e.slug === "milestone15"
                    ? { ...e, images: e.images.slice(1) }
                    : e
                }
              />
            </motion.div>
          </li>
        ))}
      </ol>
    </section>
  );
}
