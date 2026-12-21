import { pageMeta, Schema } from "@/lib/seo";
import { entries } from "@/lib/public";
import { notFound } from "next/navigation";
import Link from "@/components/SiteLink";
import { EntryView } from "@/components/content";
type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  // Development resolves individual slugs against the local editor snapshot.
  if (process.env.NODE_ENV === "development") return [];
  return (await entries("project")).map(({ slug }) => ({ slug }));
}
async function find({ params }: Props) {
  const { slug } = await params;
  return (await entries("project")).find((e) => e.slug === slug) ?? notFound();
}
export async function generateMetadata(p: Props) {
  const e = await find(p);
  return pageMeta(
    "/projects/" + e.slug,
    e.name,
    e.cardSummary || e.description,
  );
}
export default async function Project(p: Props) {
  const e = await find(p);
  return (
    <section>
      <Schema
        data={{
          "@type": "SoftwareSourceCode",
          name: e.name,
          description: e.description,
          codeRepository: e.source,
          keywords: e.tech,
          contributor: { "@type": "Person", name: "Sean Young" },
        }}
      />
      <Link href="/projects">← All projects</Link>
      <EntryView entry={e} />
    </section>
  );
}
