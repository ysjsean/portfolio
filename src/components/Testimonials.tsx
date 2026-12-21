import ArrowLink from "@/components/ArrowLink";
import { Heading, Reveal } from "./ui";
const recommendations = [
  {
    name: "Zhonghuan Dai",
    role: "Direct manager at KLASS",
    date: "August 2021",
    quote:
      "Sean is a reliable and passionate person who tries his best to coach his juniors and will spend his leisure time learning and upgrading his programming skills.",
    more: "One of the most notable about him was his willingness to pick up database design & user authentication and managed to implement it during his internship.",
  },
  {
    name: "Flex Tio",
    role: "NYP lecturer and club advisor",
    date: "May 2021",
    quote:
      "One of the most noteworthy contributions he made was starting a peer tutoring initiative within the course.",
    more: "As part of the work, he had to recruit seniors in his course to help as peer tutors and he sought collaboration with the lecturers to help publicise the initiative.",
  },
];
export function SelectedRecommendation() {
  const r = recommendations[0];
  return (
    <figure className="selectedQuote">
      <div>
        <small>04 / Recommendation</small>
        <figcaption>
          <strong>{r.name}</strong>
          <br />
          {r.role} · {r.date}
        </figcaption>
      </div>
      <div>
        <blockquote>“{r.quote}”</blockquote>
        <ArrowLink href="/about#testimonials">More recommendations</ArrowLink>
      </div>
    </figure>
  );
}
export default function Testimonials() {
  return (
    <section id="testimonials">
      <Heading label="05 / LinkedIn recommendations">
        In their <em>words.</em>
      </Heading>
      <div className="quotes">
        {recommendations.map((r) => (
          <Reveal key={r.name}>
            <figure>
              <blockquote>
                <p>{r.quote}</p>
                <details>
                  <summary>Read more</summary>
                  <p>{r.more}</p>
                </details>
              </blockquote>
              <figcaption>
                <strong>{r.name}</strong>
                {r.role} · {r.date}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
