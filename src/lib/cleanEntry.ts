import sanitize from "sanitize-html";
import type { Entry } from "./content";

// Only pass sanitised markup into the public views and local editor preview.
export function cleanEntry(entry: Entry): Entry {
  const html = entry.body;
  return html
    ? {
        ...entry,
        body: sanitize(html, {
          allowedTags: [
            "strong",
            "em",
            "p",
            "ul",
            "ol",
            "li",
            "h3",
            "br",
            "s",
            "blockquote",
          ],
          allowedAttributes: {},
        }),
      }
    : entry;
}
