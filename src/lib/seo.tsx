import type { Metadata } from "next";
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const configured =
  process.env.SITE_URL ||
  (process.env.VERCEL_ENV === "production" && host ? "https://" + host : "");
export const origin = configured ? new URL(configured).origin : undefined;
export const indexable =
  !!origin &&
  origin.startsWith("https://") &&
  process.env.NODE_ENV === "production" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
export function pageMeta(
  path: string,
  title: string,
  description: string,
): Metadata {
  const fullTitle = title + " | Sean Young";
  const images = [
    {
      url: "/social-preview.png",
      width: 1200,
      height: 630,
      alt: "Sean Young, software engineer and aspiring educator in Singapore",
    },
  ];
  return {
    title: fullTitle,
    description,
    ...(origin && {
      alternates: { canonical: origin + path },
      openGraph: {
        type: "website",
        url: origin + path,
        title: fullTitle,
        description,
        siteName: "Sean Young",
        locale: "en_SG",
        images,
      },
      twitter: {
        card: "summary_large_image",
        title: fullTitle,
        description,
        images,
      },
    }),
  };
}
export function Schema({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
