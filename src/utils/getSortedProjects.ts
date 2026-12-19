import type { CollectionEntry } from "astro:content";

/**
 * Returns projects sorted by the date they were added to the site, newest
 * first. Projects added on the same day sort by `order` (lower first, unset
 * last), then by title.
 */
export function getSortedProjects(projects: CollectionEntry<"projects">[]) {
  const day = (p: CollectionEntry<"projects">) =>
    p.data.added.toISOString().slice(0, 10);
  const order = (p: CollectionEntry<"projects">) =>
    p.data.order ?? Number.MAX_SAFE_INTEGER;

  return [...projects].sort(
    (a, b) =>
      day(b).localeCompare(day(a)) ||
      order(a) - order(b) ||
      a.data.title.localeCompare(b.data.title)
  );
}
