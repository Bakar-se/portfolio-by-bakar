import { getPosts, getProjects } from "@/lib/content";
import { isSearchIndexed, lastUpdated } from "@/lib/content-rules";
import { getBaseUrl } from "@/lib/utils";
import type { MetadataRoute } from "next";

// Google ignores changeFrequency and priority, and only trusts lastModified
// when it is accurate, so static pages leave it out rather than claiming to
// change on every build.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    "/",
    "/about",
    "/projects",
    "/blog",
    // "/shoutouts" is left out until its embedded tweets load again: they
    // currently all render as "Tweet not found".
    "/contact",
  ].map((path) => ({ url: getBaseUrl(path) }));

  const posts = getPosts()
    .filter(isSearchIndexed)
    .map((post) => ({
      url: getBaseUrl(`/blog/post/${post.slug}`),
      lastModified: new Date(lastUpdated(post)),
    }));

  const projects = getProjects()
    .filter(isSearchIndexed)
    .map((project) => ({
      url: getBaseUrl(`/projects/${project.slug}`),
      lastModified: new Date(lastUpdated(project)),
    }));

  return [...staticPages, ...posts, ...projects];
}
