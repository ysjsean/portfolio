import ArrowLink from "@/components/ArrowLink";
import { pageMeta, Schema, origin } from "@/lib/seo";
import { WorkTimeline } from "@/components/ScrollEffects";
import { entries } from "@/lib/public";
import { EntryView, Featured } from "@/components/content";
import { Heading, Reveal, TimelineItem } from "@/components/ui";
import { SelectedRecommendation } from "@/components/Testimonials";
import Skills from "@/components/Skills";
export const metadata = pageMeta(
  "/",
  "Software Engineer in Singapore",
  "Sean Young builds APIs for video systems at NCS and mentors young people in Singapore. Explore his projects, technical skills and work experience.",
);
export default async function Home() {
  const [profile] = await entries("profile");
  const projects = await entries("project");
  return (
    <>
      <Schema
        data={{
          "@type": "Person",
          name: "Sean Young",
          url: origin,
          jobTitle: "AI Engineer",
          worksFor: { "@type": "Organization", name: "NCS" },
          sameAs: [
            "https://github.com/ysjsean",
            "https://www.linkedin.com/in/ysjsean",
          ],
        }}
      />
      {profile && <EntryView entry={profile} />}
      <Skills projects={projects} />
      <Featured items={projects.filter((e) => e.featured)} />
      <section className="experience">
        <Heading label="03 / Experience">Where I’ve worked</Heading>
        <WorkTimeline>
          {(await entries("experience")).map((e) => (
            <TimelineItem key={e.slug}>
              <EntryView entry={e} />
            </TimelineItem>
          ))}
        </WorkTimeline>
      </section>
      <SelectedRecommendation />
      <section className="split morePaths">
        {[
          [
            "Volunteering",
            "Back in the classroom",
            "How I help students explore engineering and mentor children on Saturdays.",
            "/volunteering",
          ],
          [
            "About me",
            "Still becoming",
            "How I found my way from ITE to NTU, and back to ITE as a volunteer.",
            "/about",
          ],
        ].map(([label, title, text, path]) => (
          <Reveal key={path}>
            <small>{label}</small>
            <h3>{title}</h3>
            <p>{text}</p>
            <ArrowLink href={path}>{label}</ArrowLink>
          </Reveal>
        ))}
      </section>
      <section className="text-center">
        <h2>
          I build software.
          <br />
          <em>I help others learn to build it too.</em>
        </h2>
        <p>Get in touch about engineering roles, workshops or mentoring.</p>
        <ArrowLink primary href="/contact">
          Let’s connect
        </ArrowLink>
      </section>
    </>
  );
}
