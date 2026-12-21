import { pageMeta } from "@/lib/seo";
import { Heading } from "@/components/ui";
import ContactForm from "@/components/ContactForm";
import { contactEmail, contactSender } from "@/lib/contact";
export const metadata = pageMeta(
  "/contact",
  "Contact",
  "Get in touch with Sean Young in Singapore about software engineering roles, student workshops and mentoring.",
);
export default function Contact() {
  return (
    <section className="split">
      <div>
        <Heading page label="Contact">
          Let’s <em>talk.</em>
        </Heading>
        <p>
          Have a role, a software project or a workshop in mind? Tell me what
          you’re working on and where I can help.
        </p>
        <a href={"mailto:" + contactEmail}>{contactEmail} ↗</a>
        <p>
          <a href="https://www.linkedin.com/in/ysjsean">LinkedIn ↗</a>
        </p>
      </div>
      <ContactForm direct={Boolean(contactSender())} recipient={contactEmail} />
    </section>
  );
}
