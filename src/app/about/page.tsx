import ArrowLink from "@/components/ArrowLink";
import { pageMeta } from "@/lib/seo";
import { CountUp } from "@/components/ScrollEffects";
import Education from "@/components/Education";
import { entries } from "@/lib/public";
import { EntryView } from "@/components/content";
import { Heading, Reveal } from "@/components/ui";
import Testimonials from "@/components/Testimonials";
import { Journey } from "@/components/Journey";
import "./about.css";
const activities = [
  {
    place: "NYP · Peer tutoring",
    number: "12",
    unit: "tutors",
    title: "Making it easier to ask for help",
    text: "I started a peer tutoring programme and led a team of 12 tutors. We worked through the concepts classmates found difficult, one question at a time.",
  },
  {
    place: "NYP · DMIT Club",
    number: "300+",
    unit: "students",
    title: "Welcoming a new cohort",
    text: "As club vice president, I led 14 students in organising Open House and Orientation 2020. Our events reached more than 300 students.",
  },
  {
    place: "NTU · EEE Induction Fiesta",
    number: "7",
    unit: "future students",
    title: "Sharing what university felt like",
    text: "I guided seven prospective students through a day of activities and answered their questions about the course and life at NTU.",
  },
];
function BeyondClassroom() {
  return (
    <section className="leadership" id="leadership">
      <Reveal>
        <Heading label="03 / Leadership">
          Beyond the <em>classroom.</em>
        </Heading>
      </Reveal>
      <div className="activities">
        {activities.map((a) => (
          <Reveal key={a.place}>
            <article>
              <small>{a.place}</small>
              <div className="impact">
                <CountUp value={a.number} />
                <span>{a.unit}</span>
              </div>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </article>
          </Reveal>
        ))}
      </div>
      <ArrowLink primary href="/volunteering">
        See my volunteering work
      </ArrowLink>
    </section>
  );
}
export const metadata = pageMeta(
  "/about",
  "About Sean",
  "Follow Sean Young’s journey from ITE to NTU and software engineering, including his education, leadership roles and recommendations.",
);
export default async function About() {
  const [intro, chapters] = await Promise.all([
    entries("about"),
    entries("milestone"),
  ]);
  return (
    <div className="aboutPage">
      {intro.map((e) => (
        <EntryView key={e.slug} entry={e} />
      ))}
      <Journey chapters={chapters} />
      <BeyondClassroom />

      <Education />
      <Testimonials />
    </div>
  );
}
