"use client";
import ArrowLink from "@/components/ArrowLink";
import { useState, useRef, useEffect } from "react";
import { SkillTags } from "./SkillTags";
import TextReveal from "./TextReveal";
import { AboutIllustration, AboutPaths } from "./AboutIllustration";
import Link from "@/components/SiteLink";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FiMail } from "react-icons/fi";
import Image from "next/image";
import projectArt from "@/data/project-art.json";
import type { Entry, Photo } from "@/lib/content";
import { Tags, Pager, Dropdown, Heading } from "./ui";
import {
  animate,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
type Props = { entry: Entry };
export function RichText({ html }: { html?: string }) {
  return html ? (
    <div
      className="prose"
      dangerouslySetInnerHTML={{
        __html: html,
      }}
    />
  ) : null;
}
export function Gallery({
  images,
  captions = false,
}: {
  images: Photo[];
  captions?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [index, set] = useState(0);
  const current = images[index] || images[0];
  return current ? (
    <div className="album">
      {images.map((i, j) => (
        <button
          key={i.path}
          onClick={() => {
            set(j);
            ref.current?.showModal();
          }}
        >
          <img src={i.url || i.path} alt={i.alt} loading="lazy" />
          {captions && <span>{i.caption}</span>}
        </button>
      ))}
      <dialog
        ref={ref}
        aria-label="Photo viewer"
        onClick={(event) => {
          const dialog = event.currentTarget;
          if (event.target !== dialog) return;
          // Backdrop clicks target the dialog too. Keep its padding clickable.
          const { left, right, top, bottom } = dialog.getBoundingClientRect();
          if (
            event.clientX < left ||
            event.clientX > right ||
            event.clientY < top ||
            event.clientY > bottom
          ) {
            dialog.close();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") set((index + 1) % images.length);
          if (event.key === "ArrowLeft")
            set((index + images.length - 1) % images.length);
        }}
      >
        <div className="photoStage">
          <img
            loading="lazy"
            src={current.url || current.path}
            alt={current.alt}
          />
          <Pager index={index} count={images.length} change={set} />
        </div>
        <p aria-live="polite">{current.caption}</p>
        <div className="row">
          {images.length > 1 && (
            <output>
              {index + 1} / {images.length}
            </output>
          )}
          <button onClick={() => ref.current?.close()}>Close ×</button>
        </div>
      </dialog>
    </div>
  ) : null;
}
function Hero({ entry: e }: Props) {
  const photo = e.images[0];
  return (
    <div className="hero split">
      <div>
        <small>●　{e.category}</small>
        <h1>
          <TextReveal text={e.name} effect="decode" />
          <em>.</em>
        </h1>
        <div className="role">
          {e.role && <TextReveal text={e.role} effect="type" />}
        </div>
        <p>{e.description}</p>
        <RichText html={e.body} />
        <div className="row">
          <ArrowLink primary href="/projects">
            Explore my work
          </ArrowLink>
          <ArrowLink href="/about">About me</ArrowLink>
          <div className="heroSocial">
            <a href="https://github.com/ysjsean" aria-label="Sean on GitHub">
              <FaGithub />
            </a>
            <a
              href="https://www.linkedin.com/in/ysjsean"
              aria-label="Sean on LinkedIn"
            >
              <FaLinkedin />
            </a>
            <a href="mailto:seanyoungsongjie@gmail.com" aria-label="Email Sean">
              <FiMail />
            </a>
          </div>
        </div>
      </div>
      {photo && (
        <div className="portrait">
          <Image
            width={400}
            height={400}
            unoptimized={!!photo.url || photo.path.startsWith("/api/")}
            src={photo.url || photo.path}
            alt={photo.alt}
            loading="eager"
            fetchPriority="high"
          />
          <svg viewBox="0 0 500 500" fill="none" stroke="currentColor">
            <path
              d="M35 340V180A215 170 0 0 1 465 180V340M0 460H500M70 380V490M430 380V490"
              opacity=".5"
              strokeDasharray="4 5"
            />
            <path
              className="flow"
              d="M0 350H45L70 375H120M500 170H460L430 200H390"
              strokeWidth="2"
              strokeDasharray="7 3"
            />
            <circle cx="120" cy="375" r="5" />
            <circle cx="390" cy="200" r="5" />
          </svg>
          <span className="chip">&lt;/&gt; Full stack</span>
          <span className="chip">✳ Tech education</span>
        </div>
      )}
    </div>
  );
}
function ProjectTags({ entry }: Props) {
  const tags = [
    {
      label: "Institution",
      value: entry.institution,
      icon: "M2 8 12 3l10 5-10 5L2 8Zm4 3v5q6 5 12 0v-5m3-2v7",
    },
    {
      label: "Team",
      value: entry.team,
      icon:
        entry.team === "Solo"
          ? "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 20a7 6 0 0 1 14 0"
          : "M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM2 20a6.5 6 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 7m1 2q5 1 5 6",
    },
    {
      label: "Category",
      value: entry.category,
      icon: "M3 4h8l10 10-7 7L3 10V4ZM7.5 7.5h.1",
    },
  ];
  return (
    <ul className="projectTags" aria-label="Project details">
      {tags.map(
        ({ label, value, icon }) =>
          value?.trim() && (
            <li key={label} data-tag={label}>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={icon} />
              </svg>
              <span className="sr-only">{label}: </span>
              {value}
            </li>
          ),
      )}
    </ul>
  );
}
function ProjectSummary({
  entry: e,
  detail = false,
  compact = false,
}: Props & { detail?: boolean; compact?: boolean }) {
  const companion = e.images.find(
    (image) =>
      (image.path === "/projects/arduino/wiring.webp" ||
        image.path === "/projects/sudoku/complete.png") &&
      image !== e.images[0],
  );
  const i = e.images[0],
    art = projectArt.includes(e.slug) ? e.slug : "timetable";
  return (
    <>
      {detail && e.video?.startsWith("/projects/") ? (
        <video
          className="projectVideo"
          controls
          playsInline
          preload="none"
          poster={i?.url || i?.path}
          aria-label={e.name + " demonstration"}
          src={e.video}
        />
      ) : detail && e.images.length === 1 ? (
        <div className="singlePreview">
          <Gallery images={e.images} />
        </div>
      ) : (
        <div className={"cover " + art}>
          <Image
            width={960}
            height={520}
            sizes="(max-width: 720px) 90vw, 480px"
            unoptimized={!i || !!i.url || i.path.startsWith("/api/")}
            loading={detail ? "eager" : "lazy"}
            src={i?.url || i?.path || "/" + art + ".svg"}
            className={i ? "photo" : ""}
            alt={i?.alt || ""}
          />
          {companion && (
            <Image
              width={480}
              height={520}
              sizes="240px"
              unoptimized={
                !!companion.url || companion.path.startsWith("/api/")
              }
              className="photo"
              loading="lazy"
              src={companion.url || companion.path}
              alt={companion.alt}
            />
          )}
        </div>
      )}
      <div className="projectCopy">
        <ProjectTags entry={e} />
        {detail ? (
          <h1 className="pageTitle">{e.name}</h1>
        ) : (
          <h3>
            <Link className="projectTitle" href={"/projects/" + e.slug}>
              {e.name}
            </Link>
          </h3>
        )}
        {e.schedule && (
          <div className="projectPeriod">
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 3v4m10-4v4M3 10h18" />
            </svg>
            {e.schedule}
          </div>
        )}
        <p>{(compact && e.cardSummary) || e.description}</p>
        {compact ? (
          <ul className="cardStack" aria-label="Technologies and topics">
            {e.tech.slice(0, 3).map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
            {e.tech.length > 3 && (
              <li className="stackMore">
                +{e.tech.length - 3}
                <span className="sr-only">
                  {" "}
                  more including {e.tech.slice(3).join(", ")}
                </span>
              </li>
            )}
          </ul>
        ) : (
          <Tags items={e.tech} />
        )}
        <ProjectActions entry={e} detail={detail} />
      </div>
    </>
  );
}
function ProjectActions({ entry: e, detail }: Props & { detail: boolean }) {
  return (
    <div className="projectActions">
      {e.source && /^https:\/\//.test(e.source) && (
        <a
          className="repoLink"
          href={e.source}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={"Open repository for " + e.name}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18" />
          </svg>
          Repository ↗
        </a>
      )}
      {e.demo && /^https:\/\//.test(e.demo) && (
        <a href={e.demo} target="_blank" rel="noopener noreferrer">
          Live demo ↗
        </a>
      )}
      {e.slides?.startsWith("/projects/") && (
        <a
          className="repoLink"
          href={e.slides}
          target="_blank"
          rel="noopener noreferrer"
        >
          Slides (PDF) ↗
        </a>
      )}
      {detail && e.report && /^https:\/\//.test(e.report) && (
        <a href={e.report} target="_blank" rel="noopener noreferrer">
          Read report (PDF) ↗
        </a>
      )}
      {!detail && <ArrowLink href={"/projects/" + e.slug}>Details</ArrowLink>}
    </div>
  );
}
function ProjectCard({
  entry: e,
  compact = false,
}: Props & { compact?: boolean }) {
  return (
    <article className="card">
      <ProjectSummary entry={e} compact={compact} />
    </article>
  );
}
function ProjectStory({ entry: e }: Props) {
  return (
    <div className="projectStory">
      {(e.role || e.approach) && (
        <div className="storyColumns">
          {e.role && (
            <div>
              <h3>My contribution</h3>
              <p>{e.role}</p>
            </div>
          )}
          {e.approach && (
            <div>
              <h3>{e.slides ? "Our proposal" : "How it works"}</h3>
              <p>{e.approach}</p>
            </div>
          )}
        </div>
      )}
      {e.images.length > 1 && (
        <div className="walkthrough" data-project={e.slug}>
          <h3>Project walkthrough</h3>
          {e.slug === "jarms" && (
            <p>
              Hackathon prototype. All resident profiles and case details shown
              here are fictional.
            </p>
          )}
          <Gallery images={e.images} captions />
        </div>
      )}
      <RichText html={e.body} />
    </div>
  );
}
export function EntryView({ entry: e }: Props) {
  const extra = (
    <>
      <RichText html={e.body} />
      <Gallery images={e.images} />
    </>
  );
  if (e.kind === "project")
    return (
      <div className="detail">
        <div className="split">
          <ProjectSummary entry={e} detail />
        </div>
        <ProjectStory entry={e} />
      </div>
    );
  if (e.kind === "profile") return <Hero entry={e} />;
  if (e.kind === "experience")
    return (
      <article className="workRole" id={"work-" + e.slug}>
        <div className="workHeading">
          <h3>{e.name}</h3>
          <small>{e.category}</small>
        </div>
        <b>{e.role}</b>
        <p>{e.description}</p>
        <RichText html={e.body} />
        <Tags items={e.tech} />
        <Gallery images={e.images} />
      </article>
    );
  if (e.kind === "skill")
    return (
      <div className="skill">
        <h3>{e.name === "Languages" ? "Programming languages" : e.name}</h3>
        <SkillTags items={e.tech} />
        {e.description && <p>{e.description}</p>}
        {extra}
      </div>
    );
  if (e.kind === "community" && e.volunteerGroup === "ongoing")
    return (
      <article className="commitment" id={e.slug}>
        <div className="commitmentIntro">
          <div>
            <small>
              {[e.category, e.schedule].filter(Boolean).join(" · ")}
            </small>
            <h3>{e.name}</h3>
            {e.role && <b>{e.role}</b>}
          </div>
          <p>{e.description}</p>
        </div>
        <Gallery images={e.images} />
        <RichText html={e.body} />
      </article>
    );
  if (e.kind === "community")
    return (
      <article className="volunteer" id={e.slug}>
        <div>
          <small>{[e.category, e.schedule].filter(Boolean).join(" · ")}</small>
          <h3>{e.name}</h3>
          {e.role && <b>{e.role}</b>}
          <p>{e.description}</p>
          <RichText html={e.body} />
        </div>
        <Gallery images={e.images} />
      </article>
    );
  if (e.kind === "about") {
    const [first, ...rest] = e.name.split(" and ");
    return (
      <section className="aboutIntro">
        <div className="aboutLead">
          <small>01 / About me</small>
          <h1 className="pageTitle">
            {first}
            {rest.length > 0 && <em> and {rest.join(" and ")}</em>}
          </h1>
          <AboutPaths />
        </div>
        <AboutIllustration />
        <div className="aboutNotes">
          <div>
            <strong>At work</strong>
            <p>{e.description}</p>
          </div>
          {e.body && (
            <div>
              <strong>In the classroom</strong>
              <RichText html={e.body} />
            </div>
          )}
        </div>
        {e.images.length > 0 && <Gallery images={e.images} />}
      </section>
    );
  }
  return (
    <div className="block milestone">
      <h3>{e.name}</h3>
      {e.description && <p>{e.description}</p>}
      {extra}
    </div>
  );
}
export function Featured({ items }: { items: Entry[] }) {
  const count = items.length;
  const track = useRef<HTMLDivElement>(null);
  const visible = useInView(track);
  const reduced = useReducedMotion();
  const position = useMotionValue(0);
  const [paused, pause] = useState(false);
  const [hover, over] = useState(false);
  const start = useRef([0, 0]);

  // Measure progress in card widths so resizing never resets the loop.
  // Move a card to the far end only once it has fully left the viewport.
  useEffect(() => {
    if (!track.current || count < 2) return;
    const cards = Array.from(track.current.children) as HTMLElement[];
    const gap = parseFloat(getComputedStyle(track.current).columnGap);
    // With five cards there is room to show a faded preview on both edges.
    const exit = count >= 5 ? 1.5 : 1;
    function draw(value: number) {
      cards.forEach((card, i) => {
        const offset = count * Math.ceil((value - i - exit) / count) - value;
        card.style.translate = `calc(${offset * 100}% + ${offset * gap}px)`;
      });
    }
    draw(position.get());
    return position.on("change", draw);
  }, [count, position]);

  useEffect(() => {
    if (!visible || hover || paused || reduced || count < 2) return;
    const loop = animate(position, position.get() + count, {
      duration: count * 12,
      repeat: Infinity,
      ease: "linear",
    });
    return () => loop.stop();
  }, [visible, hover, paused, reduced, count, position]);

  if (!count) return null;
  function step(direction: number) {
    pause(true);
    const target = Math.round(position.get()) + direction;
    animate(position, target, {
      duration: reduced ? 0 : 0.42,
      ease: "easeOut",
    });
  }

  return (
    <section
      className="featured"
      aria-label="Featured projects"
      aria-roledescription="carousel"
    >
      <div className="row justify-between">
        <Heading label="02 / Projects">Featured projects</Heading>
        <ArrowLink href="/projects">View all projects</ArrowLink>
      </div>
      <div
        className="projectGrid track"
        ref={track}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") over(true);
        }}
        onPointerLeave={() => over(false)}
        onFocus={(e) => {
          if (!e.target.matches(":focus-visible")) return;
          pause(true);
          position.stop();
          const card = e.target.closest("article");
          if (card)
            position.set(Array.from(e.currentTarget.children).indexOf(card));
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current = [t.clientX, t.clientY];
          over(true);
        }}
        onTouchCancel={() => over(false)}
        onTouchEnd={(e) => {
          over(false);
          const t = e.changedTouches[0];
          const dx = start.current[0] - t.clientX;
          if (
            Math.abs(dx) > Math.max(40, Math.abs(start.current[1] - t.clientY))
          )
            step(Math.sign(dx));
        }}
      >
        {items.map((item) => (
          <ProjectCard key={item.slug} entry={item} compact />
        ))}
      </div>
      {count > 1 && (
        <div className="slideNav">
          <button
            className="round"
            aria-label="Previous project"
            onClick={() => step(-1)}
          >
            ←
          </button>
          <button
            className="motion-reduce:hidden"
            onClick={() => (paused ? pause(false) : step(0))}
          >
            {paused ? "Play" : "Pause"}
          </button>
          <button
            className="round"
            aria-label="Next project"
            onClick={() => step(1)}
          >
            →
          </button>
        </div>
      )}
    </section>
  );
}
export function Archive({ items }: { items: Entry[] }) {
  const [filter, set] = useState<Record<string, string>>({});
  const groups = {
    institution: "All institutions",
    team: "All teams",
  };
  const keys = Object.keys(groups) as (keyof typeof groups)[];
  const results = items.filter((e) =>
    keys.every((k) => !filter[k] || e[k] === filter[k]),
  );
  return (
    <>
      <div className="row filters">
        {keys.map((k) => (
          <Dropdown
            key={k}
            label={groups[k]}
            value={filter[k]}
            options={[...new Set(items.map((e) => e[k] || ""))]
              .filter(Boolean)
              .sort()}
            onChange={(v) => set({ ...filter, [k]: v })}
          />
        ))}
        <button onClick={() => set({})}>Clear filters</button>
        <output>
          {results.length} {results.length === 1 ? "project" : "projects"}
        </output>
      </div>
      <div className="projectGrid grid">
        {results.map((e) => (
          <ProjectCard entry={e} key={e.slug} compact />
        ))}
      </div>
      {!results.length && <p>No matches. Try clearing a filter.</p>}
    </>
  );
}
