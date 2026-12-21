import seed from "../data/seed.json";
export const kinds = [
  "profile",
  "about",
  "experience",
  "project",
  "community",
  "skill",
  "milestone",
] as const;
export type Kind = (typeof kinds)[number];
export type Photo = {
  path: string;
  alt: string;
  caption: string;
  url?: string;
};
export const volunteerGroups = {
  ongoing: "Ongoing commitments",
  tac: "The Astronauts Collective",
  corporate: "Corporate volunteering",
  past: "Earlier commitments",
} as const;
export type Entry = {
  kind: Kind;
  slug: string;
  name: string;
  description: string;
  cardSummary?: string;
  visible: boolean;
  images: Photo[];
  tech: string[];
  body?: string;
  category?: string;
  volunteerGroup?: keyof typeof volunteerGroups;
  schedule?: string;
  institution?: string;
  role?: string;
  approach?: string;
  team?: string;
  source?: string;
  report?: string;
  slides?: string;
  video?: string;
  demo?: string | null;
  featured?: boolean;
};
export const initial = seed as Entry[];
export function move<T>(rows: T[], from: number, to: number) {
  const result = rows.slice();
  if (from >= 0 && from < rows.length && to >= 0 && to < rows.length)
    result.splice(to, 0, ...result.splice(from, 1));
  return result;
}
