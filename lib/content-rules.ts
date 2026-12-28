// Rules for which content the site shows and in what order. Kept free of the
// generated `content-collections` module so they can be unit tested.

type Dated = { date: string; title: string };

/** Newest first; items from the same day are ordered by title. */
export function newestFirst<T extends Dated>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
  );
}

/** Drafts live beside published content but only show when asked for. */
export function visible<T extends { draft: boolean }>(
  items: readonly T[],
  { showDrafts }: { showDrafts: boolean },
): T[] {
  return items.filter((item) => showDrafts || !item.draft);
}

/** A Project has a Case Study when its file has body text. */
export function hasCaseStudy(project: { content: string }): boolean {
  return project.content.trim().length > 0;
}

/** The Posts that say they are about a given Project. */
export function postsAbout<T extends { project?: string }>(
  posts: readonly T[],
  projectSlug: string,
): T[] {
  return posts.filter((post) => post.project === projectSlug);
}

/**
 * Whether a Post or Project Page should appear in search results: yes, unless
 * its `noindex` switch is on. It stays on the site either way.
 */
export function isSearchIndexed(item: { noindex?: boolean }): boolean {
  return !item.noindex;
}

/** When a Post or Project last changed: its `updated` date, or its `date`. */
export function lastUpdated(item: { date: string; updated?: string }): string {
  return item.updated ?? item.date;
}

/** The newest change across several Posts or Projects, for a page that lists them. */
export function latestUpdate(
  items: readonly { date: string; updated?: string }[],
): string | undefined {
  return items.map(lastUpdated).sort().at(-1);
}

type ResolveImage = (image: string) => string;

/** The document's own image if it names one, otherwise the fallback. */
function coverOr(
  image: string | null | undefined,
  fallback: string,
  resolve: ResolveImage,
): string {
  return image?.trim() ? resolve(image.trim()) : fallback;
}

/**
 * A Post's cover image: its own `image`, or its Share Card when it has none,
 * so the cover can't fall out of step with the Post's title.
 */
export function postCover(
  image: string | null | undefined,
  slug: string,
  resolve: ResolveImage,
): string {
  return coverOr(image, `/blog/post/${slug}/opengraph-image`, resolve);
}

/**
 * A Project's image: its own screenshot, or a generated card with its title
 * and Stack when it has none yet (see `app/(marketing)/projects/[slug]/cover`).
 */
export function projectCover(
  image: string | null | undefined,
  slug: string,
  resolve: ResolveImage,
): string {
  return coverOr(image, `/projects/${slug}/cover`, resolve);
}

/**
 * The alt text for a Project's image: its own `imageAlt` if it has one,
 * otherwise a plain account of what is shown, a screenshot or the generated
 * card.
 */
export function projectImageAlt(project: {
  title: string;
  imageAlt?: string | null;
  hasScreenshot: boolean;
}): string {
  if (project.imageAlt?.trim()) return project.imageAlt.trim();
  return project.hasScreenshot
    ? `Screenshot of ${project.title}`
    : `${project.title} project card listing its stack`;
}
