import { pageMeta } from "@/lib/seo";
import { newestFirst } from "@/lib/schedule";
import { entries } from "@/lib/public";
import { Archive } from "@/components/content";
import { Heading } from "@/components/ui";
export const metadata = pageMeta(
  "/projects",
  "Software and Hardware Projects",
  "Explore Sean Young’s software and hardware projects, from AI-assisted alert triage to an NTU faculty timetable converter, with source code and demos.",
);
export default async function Projects() {
  return (
    <section>
      <Heading page label="Project archive">
        All <em>projects.</em>
      </Heading>
      <Archive items={(await entries("project")).sort(newestFirst)} />
    </section>
  );
}
