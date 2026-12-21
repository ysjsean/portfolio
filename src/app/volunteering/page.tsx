import { pageMeta } from "@/lib/seo";
import { newestFirst } from "@/lib/schedule";
import { entries } from "@/lib/public";
import { volunteerGroups } from "@/lib/content";
import { EntryView } from "@/components/content";
import Engagement from "@/components/Engagement";
import { Heading, Reveal } from "@/components/ui";
export const metadata = pageMeta(
  "/volunteering",
  "Volunteering and Mentoring",
  "Explore Sean Young’s weekly mentoring with TOUCH Young Arrows, career workshops with The Astronauts Collective and corporate volunteering in Singapore.",
);
export default async function Volunteering() {
  const rows = (await entries("community")).sort(newestFirst);
  const groups = Object.entries(volunteerGroups)
    .map(([id, label]) => ({
      id,
      label,
      items: rows.filter((e) => (e.volunteerGroup || "past") === id),
    }))
    .filter((group) => group.items.length);
  return (
    <>
      <section className="volIntro">
        <Heading page label="Volunteering">
          Coming <em>full circle.</em>
        </Heading>
        <p>
          Some Saturdays, I’m helping a child work through a maths problem.
          Other days, I’m back at ITE, answering questions I once had about a
          career in tech.
        </p>
        <div className="row volLinks">
          {groups.map((g) => (
            <a key={g.id} href={"#" + g.id}>
              {g.id === "tac" ? "TAC" : g.label}
            </a>
          ))}
        </div>
      </section>
      {groups.map(({ id, label, items }) => (
        <section className={"volGroup " + id} key={id} id={id}>
          <Reveal>
            <h2>{label}</h2>
            {id === "tac" && (
              <p>Volunteer since April 2026 · Ad hoc engagements</p>
            )}
          </Reveal>
          {items.map((entry, i) => (
            <Reveal key={entry.slug}>
              {id !== "ongoing" ? (
                <Engagement entry={entry} expanded={id !== "past" && i === 0} />
              ) : (
                <EntryView entry={entry} />
              )}
            </Reveal>
          ))}
        </section>
      ))}
    </>
  );
}
