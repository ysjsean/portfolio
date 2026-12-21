"use client";
import { cleanEntry } from "@/lib/cleanEntry";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { type Entry, type Kind, kinds, volunteerGroups } from "@/lib/content";
import { upload } from "@/lib/images";
import { EntryView } from "./content";
import { Field, RichEditor, Sortable } from "./Fields";
import {
  FiUser,
  FiBookOpen,
  FiBriefcase,
  FiGrid,
  FiHeart,
  FiCode,
  FiFlag,
  FiPlus,
  FiSave,
  FiUploadCloud,
  FiEye,
  FiTrash2,
  FiImage,
  FiLink,
  FiEdit3,
  FiList,
  FiStar,
  FiMonitor,
} from "react-icons/fi";
import projectArt from "@/data/project-art.json";

const sections = {
  profile: ["Profile", FiUser],
  about: ["About", FiBookOpen],
  experience: ["Experience", FiBriefcase],
  project: ["Projects", FiGrid],
  community: ["Volunteering", FiHeart],
  skill: ["Skills", FiCode],
  milestone: ["Milestones", FiFlag],
} as const;
const panels = {
  overview: ["Overview", FiList],
  story: ["Story", FiEdit3],
  links: ["Links", FiLink],
  media: ["Media", FiImage],
  preview: ["Preview", FiEye],
} as const;
type Panel = keyof typeof panels;
function Tabs<T extends string>({
  choices,
  active,
  change,
  labels,
  title,
  count,
}: {
  choices: readonly T[];
  active: T;
  change: (item: T) => void;
  labels: Record<T, readonly [string, typeof FiGrid]>;
  title: string;
  count?: number;
}) {
  return (
    <div className="edTabs" role="tablist" aria-label={title}>
      {choices.map((item, i) => {
        const [label, Icon] = labels[item];
        return (
          <button
            type="button"
            role="tab"
            aria-selected={active === item}
            tabIndex={active === item ? 0 : -1}
            key={item}
            id={"tab-" + item}
            aria-controls={title === "Sections" ? "edSection" : "edPanel"}
            onClick={() => change(item)}
            onKeyDown={(e) => {
              const next = (
                {
                  ArrowRight: i + 1,
                  ArrowLeft: i - 1,
                  Home: 0,
                  End: choices.length - 1,
                } as Record<string, number>
              )[e.key];
              if (next === undefined) return;
              e.preventDefault();
              const id = choices[(next + choices.length) % choices.length];
              document.getElementById("tab-" + id)?.focus();
              change(id);
            }}
          >
            <Icon aria-hidden />
            {label}
            {item === "media" && <span>{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
function Toggle({
  children,
  checked,
  change,
}: {
  children: ReactNode;
  checked: boolean;
  change: (v: boolean) => void;
}) {
  return (
    <label className="edToggle">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => change(e.target.checked)}
      />
      {children}
    </label>
  );
}

import { snapshot, type Db } from "@/lib/supabase";
export default function Editor({
  initial,
  cloud,
  revision,
  deploy,
  logout,
}: {
  initial: Entry[];
  cloud?: Db;
  revision?: number;
  deploy?: boolean;
  logout?: () => void;
}) {
  const [current, setRevision] = useState(revision);
  const confirmation = useRef<HTMLDialogElement>(null);
  const [publishing, setPublishing] = useState(false);
  const [rows, set] = useState(initial),
    [kind, choose] = useState<Kind>("project"),
    [position, select] = useState(0),
    [status, message] = useState(""),
    [busy, wait] = useState(false),
    [dirty, mark] = useState(false),
    [version, bump] = useState(0);
  const [panel, show] = useState<Panel>("overview");
  const router = useRouter();
  const list = rows.filter((r) => r.kind === kind),
    entry = list[position];
  function update(next: Entry[]) {
    set(next);
    mark(true);
    message("");
  }
  function replace(next: Entry[]) {
    update([...rows.filter((r) => r.kind !== kind), ...next]);
  }
  function patch(changes: Partial<Entry>) {
    update(rows.map((r) => (r === entry ? { ...r, ...changes } : r)));
  }
  function switchTo(i: number) {
    select(i);
    show("overview");
    bump((v) => v + 1);
  }
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (dirty) e.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function run(fn: () => Promise<void>) {
    wait(true);
    try {
      await fn();
    } catch (e) {
      message(String(e));
    } finally {
      wait(false);
    }
  }
  function save(publish: boolean) {
    return run(async () => {
      if (publish && deploy) {
        setPublishing(true);
        message("Saving visible entries to Supabase…");
      }
      if (cloud) {
        if (
          rows.some((r) => !r.name.trim() || !/^[a-z0-9-]+$/.test(r.slug)) ||
          new Set(rows.map((r) => r.slug)).size !== rows.length
        )
          throw Error("Each entry needs a title and unique lowercase slug.");
        const { data, error } = await cloud.rpc("save_portfolio", {
          items: snapshot(rows),
          expected: current,
          publish,
        });
        if (error) throw Error(error.message);
        setRevision(data);
        mark(false);
        if (publish && deploy) {
          message("Snapshot saved. Requesting a Vercel build…");
          try {
            const { data: auth } = await cloud.auth.getSession();
            if (!auth.session) throw Error("Sign in again.");
            const response = await fetch(
              process.env.NODE_ENV === "development"
                ? "/api/local/deploy"
                : "/api/publish",
              {
                method: "POST",
                headers: {
                  ...(process.env.NODE_ENV === "development"
                    ? { "x-portfolio": "local" }
                    : {}),
                  "Content-Type": "application/json",
                  Authorization: "Bearer " + auth.session.access_token,
                },
                body: JSON.stringify({ revision: data }),
              },
            );
            if (!response.ok) throw Error(await response.text());
            message(
              "Vercel accepted the build. Check Deployments for its status.",
            );
          } catch (error) {
            message("Snapshot saved. Deployment unconfirmed. " + String(error));
          }
          return;
        }
        message(
          publish
            ? "Cloud snapshot saved. Rebuild to deploy."
            : "Cloud draft saved.",
        );
        return;
      }
      const response = await fetch("/api/local", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-portfolio": "local" },
        body: JSON.stringify({ rows, publish }),
      });
      if (!response.ok) throw Error(await response.text());
      mark(false);
      message(publish ? "Published locally." : "Draft saved on this computer.");
      router.refresh();
    });
  }
  const project = kind === "project",
    job = kind === "experience",
    profile = kind === "profile",
    single = profile || kind === "about";

  const tabs: Panel[] = project
    ? ["overview", "story", "links", "media", "preview"]
    : ["overview", "story", "media", "preview"];
  const sectionName = sections[kind][0];
  const add = () => {
    replace([
      ...list,
      {
        kind,
        name: "New " + (kind === "community" ? "activity" : kind),
        slug: kind + "-" + crypto.randomUUID().slice(0, 8),
        description: "",
        visible: false,
        tech: [],
        images: [],
      },
    ]);
    switchTo(list.length);
  };
  const field = (
    key: keyof Pick<
      Entry,
      | "name"
      | "description"
      | "category"
      | "role"
      | "schedule"
      | "institution"
      | "slug"
      | "cardSummary"
      | "approach"
      | "source"
      | "report"
      | "slides"
      | "video"
    >,
    label: string,
    multi = false,
  ) => (
    <Field
      label={label}
      value={entry[key]}
      multi={multi}
      change={(v) => patch({ [key]: v })}
    />
  );
  return (
    <div className="studio">
      <fieldset disabled={busy}>
        <div className="edBar">
          <div>
            <div className="edLocal">
              <FiMonitor /> {cloud ? "Supabase workspace" : "Local workspace"}
            </div>
            <h1>Portfolio editor</h1>
          </div>
          {logout && (
            <button
              onClick={() => {
                if (!dirty || confirm("Discard unsaved changes?")) logout();
              }}
            >
              Sign out
            </button>
          )}
          <div className="edActions">
            <output className={dirty ? "dirty" : ""} aria-live="polite">
              {busy
                ? "Working…"
                : status || (dirty ? "Unsaved changes" : "No unsaved changes")}
            </output>
            <button onClick={() => save(false)}>
              <FiSave />
              Save draft
            </button>
            <button
              className="edPrimary"
              onClick={() => {
                if (!deploy) return save(true);
                setPublishing(false);
                confirmation.current?.showModal();
              }}
            >
              <FiUploadCloud />
              {deploy
                ? "Publish to Vercel"
                : cloud
                  ? "Publish snapshot"
                  : "Publish locally"}
            </button>
          </div>
        </div>
        <label className="edSectionPicker">
          Section
          <select
            value={kind}
            onChange={(e) => {
              choose(e.target.value as Kind);
              switchTo(0);
            }}
          >
            {kinds.map((k) => (
              <option key={k} value={k}>
                {sections[k][0]}
              </option>
            ))}
          </select>
        </label>
        <Tabs
          title="Sections"
          choices={kinds}
          labels={sections}
          active={kind}
          change={(k) => {
            choose(k);
            switchTo(0);
          }}
        />
        <div
          id="edSection"
          role="tabpanel"
          aria-labelledby={"tab-" + kind}
          className={single ? "edLayout edSingle" : "edLayout"}
        >
          {!single && (
            <aside className="edList">
              <div className="edListHead">
                <h2>
                  {sectionName} <span>{list.length}</span>
                </h2>
                <button onClick={add} aria-label={"Add to " + sectionName}>
                  <FiPlus />
                  Add
                </button>
              </div>
              {list.length > 0 && (
                <select
                  className="edPicker"
                  aria-label="Choose entry"
                  value={position}
                  onChange={(e) => switchTo(Number(e.target.value))}
                >
                  {list.map((item, i) => (
                    <option key={i} value={i}>
                      {item.name || "Untitled"}
                      {!item.visible ? " (draft)" : ""}
                    </option>
                  ))}
                </select>
              )}
              <Sortable
                items={list}
                change={(next) => {
                  replace(next);
                  switchTo(next.indexOf(entry));
                }}
                render={(item, i) => {
                  const Icon = sections[kind][1];
                  const thumb =
                    item.images[0]?.url ||
                    item.images[0]?.path ||
                    (project && projectArt.includes(item.slug)
                      ? "/" + item.slug + ".svg"
                      : "");
                  return (
                    <button
                      className="edEntry"
                      aria-pressed={i === position}
                      onClick={() => switchTo(i)}
                    >
                      {thumb ? (
                        <img src={thumb} alt="" />
                      ) : (
                        <Icon aria-hidden />
                      )}
                      <span>
                        <strong>{item.name || "Untitled"}</strong>
                        <span>
                          {!item.visible
                            ? "Draft"
                            : item.schedule ||
                              item.institution ||
                              item.category ||
                              item.role ||
                              sectionName}
                        </span>
                      </span>
                      {item.featured && (
                        <FiStar title="Featured" className="edStar" />
                      )}
                    </button>
                  );
                }}
              />
            </aside>
          )}
          {!entry ? (
            <div className="edEmpty">
              No entries yet. Use Add to create one.
            </div>
          ) : (
            <div key={version} className="edCard">
              <div className="edHeading">
                <h2>{entry.name || "Untitled"}</h2>
                <div>
                  {!single && (
                    <Toggle
                      checked={entry.visible}
                      change={(visible) => patch({ visible })}
                    >
                      Include when publishing
                    </Toggle>
                  )}
                  {project && (
                    <Toggle
                      checked={!!entry.featured}
                      change={(featured) => patch({ featured })}
                    >
                      Featured on home
                    </Toggle>
                  )}
                </div>
              </div>
              <Tabs
                title="Entry settings"
                choices={tabs}
                labels={panels}
                active={panel}
                change={show}
                count={entry.images.length}
              />
              <div
                role="tabpanel"
                id="edPanel"
                aria-labelledby={"tab-" + panel}
                className="edPanel"
              >
                {panel === "overview" && (
                  <>
                    <div className="edPair">
                      {field(
                        "name",
                        profile ? "Name" : job ? "Organisation" : "Title",
                      )}
                      {project && field("slug", "URL slug")}
                      {kind === "milestone" &&
                        field("category", "Chapter and dates")}
                      {profile && field("category", "Location and title")}
                      {job && field("category", "Dates")}
                      {kind === "community" && (
                        <label>
                          Volunteering section
                          <select
                            value={entry.volunteerGroup || "past"}
                            onChange={(e) =>
                              patch({
                                volunteerGroup: e.target
                                  .value as Entry["volunteerGroup"],
                              })
                            }
                          >
                            {Object.entries(volunteerGroups).map(
                              ([key, label]) => (
                                <option key={key} value={key}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                        </label>
                      )}
                    </div>
                    {project && (
                      <div className="edPair">
                        {field("institution", "Institution or workplace")}
                        {field("schedule", "Dates or duration")}
                        {field("category", "Category")}
                        <label>
                          Team
                          <select
                            value={entry.team || ""}
                            onChange={(e) => patch({ team: e.target.value })}
                          >
                            <option value="">Select team</option>
                            <option>Solo</option>
                            <option>Group</option>
                          </select>
                        </label>
                      </div>
                    )}
                    {kind === "community" && (
                      <div className="edPair">
                        {field("category", "Organisation or programme")}
                        {field("schedule", "Dates or frequency")}
                      </div>
                    )}
                    {(job || profile || kind === "community") &&
                      field("role", "Role")}
                    {field(
                      "description",
                      kind === "milestone"
                        ? "Introduction (optional)"
                        : "Summary",
                      true,
                    )}
                    {project &&
                      field(
                        "cardSummary",
                        "Short summary for project cards",
                        true,
                      )}
                    {(project || job || kind === "skill") && (
                      <label>
                        Skills and technologies
                        <input
                          defaultValue={entry.tech.join(", ")}
                          onChange={(e) =>
                            patch({
                              tech: [
                                ...new Set(
                                  e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                ),
                              ],
                            })
                          }
                        />
                        <span className="edHelp">
                          Separate each item with a comma.
                        </span>
                      </label>
                    )}
                    {!single && (
                      <button
                        className="edRemove"
                        onClick={() => {
                          if (
                            confirm(
                              "Remove this entry from your working draft?",
                            )
                          ) {
                            replace(list.filter((r) => r !== entry));
                            switchTo(0);
                          }
                        }}
                      >
                        <FiTrash2 />
                        Remove entry
                      </button>
                    )}
                  </>
                )}
                {panel === "story" && (
                  <>
                    {project && (
                      <>
                        {field("role", "My contribution", true)}
                        {field("approach", "How it works", true)}
                      </>
                    )}
                    {kind === "milestone" && (
                      <span className="edHelp">
                        Use List for timeline points and Bold for highlights.
                      </span>
                    )}
                    <RichEditor
                      value={entry.body}
                      change={(body) => patch({ body })}
                    />
                  </>
                )}
                {panel === "links" && project && (
                  <>
                    {field("source", "Source repository URL")}
                    <Field
                      label="Live demo URL"
                      value={entry.demo}
                      change={(demo) => patch({ demo })}
                    />
                    {field("report", "Project report URL (PDF)")}
                    {field("slides", "Slide deck path (/projects/…pdf)")}
                    {field("video", "Video path (/projects/…mp4)")}
                  </>
                )}
                {panel === "media" && (
                  <>
                    <label className="edUpload">
                      <FiUploadCloud />{" "}
                      {profile ? "Choose a portrait" : "Add images"}
                      <span>
                        JPEG, PNG or WebP. The first image is the cover.
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple={!profile}
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          e.target.value = "";
                          if (files.length)
                            run(async () => {
                              const added = [];
                              for (const f of files)
                                added.push(await upload(f, cloud));
                              patch({
                                images: profile
                                  ? added
                                  : [...entry.images, ...added],
                              });
                            });
                        }}
                      />
                    </label>
                    <Sortable
                      items={entry.images}
                      change={(images) => patch({ images })}
                      render={(photo, i) => (
                        <div className="edPhoto">
                          <div>
                            <img
                              src={photo.url || photo.path}
                              alt={photo.alt}
                            />
                            <span>
                              {i === 0 ? "Cover" : "Image " + (i + 1)}
                            </span>
                          </div>
                          <div>
                            {(["alt", "caption"] as const).map((key) => (
                              <Field
                                key={key}
                                label={key === "alt" ? "Alt text" : "Caption"}
                                value={photo[key]}
                                change={(v) =>
                                  patch({
                                    images: entry.images.map((p, j) =>
                                      j === i ? { ...p, [key]: v } : p,
                                    ),
                                  })
                                }
                              />
                            ))}
                            <button
                              className="edRemove"
                              onClick={() =>
                                patch({
                                  images: entry.images.filter(
                                    (p) => p !== photo,
                                  ),
                                })
                              }
                            >
                              <FiTrash2 />
                              Remove image
                            </button>
                          </div>
                        </div>
                      )}
                    />
                  </>
                )}
                {panel === "preview" && (
                  <div className="edPreview">
                    <EntryView entry={cleanEntry(entry)} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </fieldset>
      {deploy && (
        <dialog
          ref={confirmation}
          className="edConfirm"
          aria-labelledby="publish-title"
        >
          <h2 id="publish-title">
            {publishing ? "Publishing status" : "Publish to your live site?"}
          </h2>
          {publishing ? (
            <>
              <p role="status">{status}</p>
              <button onClick={() => confirmation.current?.close()}>
                Close
              </button>
            </>
          ) : (
            <>
              <p>
                This saves your changes and asks Vercel to rebuild the site with
                all visible entries, photos, résumé and video. The current site
                stays online during the build.
              </p>
              <div>
                <button onClick={() => confirmation.current?.close()}>
                  Cancel
                </button>
                <button
                  className="edPrimary"
                  disabled={busy}
                  onClick={() => save(true)}
                >
                  Confirm publish
                </button>
              </div>
            </>
          )}
        </dialog>
      )}
    </div>
  );
}
