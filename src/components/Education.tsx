import ArrowLink from "@/components/ArrowLink";
import {
  TbSchool,
  TbCode,
  TbBroadcast,
  TbWorld,
  TbTrophy,
  TbHeartHandshake,
  TbCertificate,
  TbMedal,
} from "react-icons/tb";
import { Heading, Reveal } from "./ui";
import { ResumeLinks } from "./Resume";

const qualifications = [
  {
    school: "Nanyang Technological University",
    year: 2025,
    icon: TbSchool,
    course: "Bachelor of Engineering in Information Engineering and Media",
    points: ["Honours"],
  },
  {
    school: "Nanyang Polytechnic",
    year: 2021,
    icon: TbCode,
    course: "Diploma in Multimedia & Infocomm Technology",
    points: [
      "Diploma with Merit — top 10% of graduates",
      "Director’s List — all 6 semesters",
      "GPA 3.91/4",
    ],
  },
  {
    school: "Institute of Technical Education",
    year: 2018,
    icon: TbBroadcast,
    course: "Higher Nitec in Broadcast & Media Technology",
    points: [
      "Gold Course Medal — first in my cohort",
      "Certificate of Merit — top 5%",
      "Director’s List — 2016–2017",
    ],
  },
  {
    school: "Institute of Technical Education",
    year: 2016,
    icon: TbWorld,
    course: "Nitec in Social Media & Web Development",
    points: ["Industry Collaboration Award — 2015", "EAGLES Award — 2015"],
  },
];
const recognition = [
  {
    icon: TbTrophy,
    title: "DMIT Project Showcase Awards",
    period: "2019–2020",
    points: [
      "Best MVC Application — Internet Programming",
      "Best Web Application Development — Cross-Module Open Source Web Solutions",
      "Popular Choice Award — Cross-Module Web Design & Development, selected by lecturers and peers",
    ],
  },
  {
    icon: TbHeartHandshake,
    title: "Character, service & leadership",
    period: "2017–2019",
    points: [
      "GIC Sparks & Smiles Award (2019) — character, resilience and community service",
      "EAGLES Award (2017 and 2018) — leadership, service and character",
      "Edusave Character Award (2017) — top 2% for exemplary character and values",
    ],
  },
  {
    icon: TbCertificate,
    title: "Technical skills & scholarships",
    period: "2016–2018",
    points: [
      "Certificate of Excellence (2018) — performance during my industrial attachment",
      "Edusave Skills Award (2018) — top 10% for course-related and technical skills",
      "CDC & CCC ITE Scholarship (2016 and 2017)",
    ],
  },
  {
    icon: TbMedal,
    title: "Programmes & participation",
    period: "2016–2025",
    points: [
      "#Hack 2025 Challenge — Certificate of Participation from I AM LOGOS. I worked with a team of 15 to develop game concepts around faith.",
      "Overseas Cultural & Sports Programme (2016) — an ITE exchange in Vietnam",
    ],
  },
];
function Points({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}
export default function Education() {
  return (
    <section id="education" className="credentials">
      <div className="educationTop">
        <Heading label="04 / Education">
          Education <em>&amp; awards.</em>
        </Heading>
        <ResumeLinks />
      </div>
      <div className="degreeGrid">
        {qualifications.map(({ school, year, icon: Icon, course, points }) => (
          <Reveal key={year}>
            <article className="degree">
              <div className="degreeMeta">
                <Icon aria-hidden size={25} />
                <span>{school}</span>
                <time>{year}</time>
              </div>
              <h3>{course}</h3>
              <Points items={points} />
            </article>
          </Reveal>
        ))}
      </div>
      <div className="recognition">
        {recognition.map(({ icon: Icon, title, period, points }) => (
          <details key={title}>
            <summary>
              <Icon aria-hidden size={23} />
              <strong>{title}</strong>
              <time>{period}</time>
            </summary>
            <Points items={points} />
          </details>
        ))}
      </div>
      <ArrowLink href="/#skills">Skills and spoken languages</ArrowLink>
    </section>
  );
}
