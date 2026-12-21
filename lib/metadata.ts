import AUTHOR from "@/config/seo/author";
import HEAD from "@/config/seo/head";
import type { HeadType } from "@/types";
import type { Metadata } from "next";
import { getBaseUrl } from "./utils";

/** The site's identity, used for titles, Share Cards and structured data. */
export const SITE = {
  name: AUTHOR.name,
  shortName: "Bakar",
  headline: "Full-Stack Software Engineer",
} as const;

/** The RSS and Atom feeds, linked from each page's head. */
export const FEED_ALTERNATES = {
  "application/rss+xml": getBaseUrl("/rss.xml"),
  "application/atom+xml": getBaseUrl("/feed.xml"),
};

/**
 * The home page's canonical and Share Card URL; the rest of its metadata is
 * the root layout's. Spelled with a trailing `/` to match the sitemap.
 */
export function homeMetadata(): Metadata {
  const url = getBaseUrl("/");
  const head = getPageHead("Home");
  return {
    alternates: { canonical: url, types: FEED_ALTERNATES },
    openGraph: {
      type: "website",
      locale: "en",
      siteName: SITE.name,
      url,
      title: head.title,
      description: head.description,
    },
  };
}

/** The title template every page except the home page uses. */
export const TITLE_TEMPLATE = `%s · ${SITE.shortName}`;

export function getPageHead(page: string): HeadType {
  const head = HEAD.find((entry) => entry.page === page);
  if (!head)
    throw new Error(`No SEO entry for page "${page}" in config/seo/head.ts`);
  return head;
}

/**
 * Metadata for one of the top-level pages listed in config/seo/head.ts.
 *
 * Each page sets its own Open Graph and X fields. Without them Next.js reuses
 * the root layout's, and every shared link shows the home page's title and
 * URL. Setting them also drops the image inherited from
 * `app/opengraph-image.tsx`, so the site Share Card is linked explicitly.
 */
export function pageMetadata(page: string): Metadata {
  const head = getPageHead(page);
  const url = getBaseUrl(head.slug);
  // The configured title is already complete, so skip the title template.
  const shareTitle = head.title;
  const imageAlt = `${SITE.name}, ${SITE.headline}`;
  return {
    title: { absolute: head.title },
    description: head.description,
    alternates: { canonical: url, types: FEED_ALTERNATES },
    openGraph: {
      type: "website",
      locale: "en",
      siteName: SITE.name,
      url,
      title: shareTitle,
      description: head.description,
      images: [
        { url: "/opengraph-image", width: 1200, height: 630, alt: imageAlt },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: AUTHOR.twitterAddress,
      creator: AUTHOR.twitterAddress,
      title: shareTitle,
      description: head.description,
      images: [{ url: "/twitter-image", alt: imageAlt }],
    },
  };
}

/** The longest a search-result title can be before Google truncates it. */
export const MAX_TITLE_LENGTH = 60;

/**
 * A Project Page's title: its own `seoTitle` if it has one, otherwise the
 * fullest of a few standard forms that fits in {@link MAX_TITLE_LENGTH}, so
 * short project names still make a descriptive title.
 */
export function projectPageTitle(project: {
  title: string;
  seoTitle?: string | null;
  hasCaseStudy: boolean;
}): string {
  if (project.seoTitle?.trim()) return project.seoTitle.trim();
  const kind = project.hasCaseStudy ? "Case Study" : "Project";
  const forms = [
    `${project.title} · ${kind} by ${SITE.name}`,
    `${project.title} · ${SITE.name}`,
    TITLE_TEMPLATE.replace("%s", project.title),
  ];
  return (
    forms.find((form) => [...form].length <= MAX_TITLE_LENGTH) ?? project.title
  );
}
