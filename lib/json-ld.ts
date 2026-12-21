// Structured data (schema.org JSON-LD) so search engines understand who the
// site belongs to and what each page is. The Person is described once, in the
// root layout; every other block points at it by its `@id`.

import AUTHOR from "@/config/seo/author";
import socialConfig from "@/config/social";
import { getBaseUrl } from "@/lib/utils";
import { lastUpdated } from "./content-rules";
import { SITE } from "./metadata";
import type { PostSeoData } from "./post-seo";

function absolute(url: string) {
  return /^https?:\/\//.test(url) ? url : getBaseUrl(url);
}

/** The `@id` of the site owner's Person node. */
export function personId() {
  return getBaseUrl("/#person");
}

/** The `@id` of the WebSite node. */
export function websiteId() {
  return getBaseUrl("/#website");
}

/** A reference to the Person, for authors and publishers. */
function personRef() {
  return {
    "@type": "Person",
    "@id": personId(),
    name: AUTHOR.name,
    url: getBaseUrl(),
  };
}

/**
 * The technologies the site owner works with, as listed in config/resume.ts
 * and on the home page. Kept to the core skills rather than every tool.
 */
const KNOWS_ABOUT = [
  "Full-stack web development",
  "SaaS development",
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "NestJS",
  "Express.js",
  "MongoDB",
  "PostgreSQL",
  "Prisma",
  "AWS",
  "Docker",
  "LangChain",
  "LangGraph",
  "LLM integrations",
];

export function personJsonLd() {
  const profiles = socialConfig
    .map((social) => social.href)
    .filter((href) => href.startsWith("http"));

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(),
    name: AUTHOR.name,
    alternateName: SITE.shortName,
    url: getBaseUrl(),
    image: getBaseUrl(AUTHOR.avatar),
    jobTitle: SITE.headline,
    description:
      "Full-stack software engineer with almost 5 years of experience building production SaaS applications, web platforms and AI-powered products.",
    knowsAbout: KNOWS_ABOUT,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "University of Gujrat",
      url: "https://uog.edu.pk/",
    },
    worksFor: {
      "@type": "Organization",
      name: "ExpertTutor",
    },
    homeLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lahore",
        addressCountry: "PK",
      },
    },
    sameAs: [...new Set([...profiles, AUTHOR.twitterUrl])],
    // Kept on purpose so people can reach out.
    email: AUTHOR.email,
  };
}

/** The site itself, for the home page. */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId(),
    name: SITE.name,
    url: getBaseUrl(),
    inLanguage: "en",
    publisher: { "@id": personId() },
  };
}

/** The About page: a profile of the site owner. */
export function profilePageJsonLd() {
  const url = getBaseUrl("/about");
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": url,
    url,
    name: `About ${AUTHOR.name}`,
    isPartOf: { "@id": websiteId() },
    mainEntity: { "@id": personId() },
  };
}

export function blogPostingJsonLd(post: PostSeoData, slug: string) {
  const url = getBaseUrl(`/blog/post/${slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: absolute(post.image ?? AUTHOR.avatar),
    datePublished: post.date,
    dateModified: lastUpdated(post),
    author:
      post.author === AUTHOR.name
        ? personRef()
        : { "@type": "Person", name: post.author },
    publisher: personRef(),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    url,
    keywords: post.tags.join(", "),
    articleSection: post.category,
  };
}

/** A Project Page: a piece of work the site owner built. */
export function projectJsonLd(project: {
  slug: string;
  title: string;
  description: string;
  image: string;
  date: string;
  updated?: string;
  stack: string[];
  webUrl?: string | null;
}) {
  const url = getBaseUrl(`/projects/${project.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": url,
    url,
    name: project.title,
    description: project.description,
    image: absolute(project.image),
    dateCreated: project.date,
    dateModified: lastUpdated(project),
    keywords: project.stack.join(", "),
    creator: { "@id": personId() },
    isPartOf: { "@id": websiteId() },
    ...(project.webUrl ? { sameAs: project.webUrl } : {}),
  };
}
