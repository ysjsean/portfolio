import { entries } from "@/lib/public";
import type { Entry } from "@/lib/content";
import { Heading } from "./ui";
import { SkillTags } from "./SkillTags";
import SkillExplorer from "./SkillExplorer";

export default async function Skills({ projects }: { projects: Entry[] }) {
  const [skills, jobs] = await Promise.all([
    entries("skill"),
    entries("experience"),
  ]);
  if (!skills.length) return null;
  const primary = [
    "React",
    "TypeScript",
    "Python",
    "Java",
    "Spring Boot",
    "PostgreSQL",
  ].filter((name) => skills.some((s) => s.tech.includes(name)));
  const examples = [...jobs, ...projects].map((e) => ({
    name: e.name,
    tech: e.tech,
    href: e.kind === "experience" ? "#work-" + e.slug : "/projects/" + e.slug,
  }));
  return (
    <section className="skills" id="skills">
      <Heading label="01 / Technical skills">What I work with</Heading>
      <SkillExplorer primary={primary} examples={examples} />
      <details className="moreSkills">
        <summary>More tools and technologies</summary>
        <div className="grid gap-x-8 md:grid-cols-2">
          {skills.map((e) => (
            <div key={e.slug} className="skill">
              <h3>
                {e.name === "Languages" ? "Programming languages" : e.name}
              </h3>
              <SkillTags items={e.tech.filter((t) => !primary.includes(t))} />
              {e.description && <p>{e.description}</p>}
            </div>
          ))}
        </div>
      </details>
      <p className="spoken">
        <strong>Spoken languages</strong>
        <span>English · Fluent</span>
        <span>Mandarin · Conversational</span>
      </p>
    </section>
  );
}
