import { getPosts, getProjects } from "@/lib/content";
import {
  isSearchIndexed,
  lastUpdated,
  latestUpdate,
} from "@/lib/content-rules";
import { getBaseUrl } from "@/lib/utils";
import type { MetadataRoute } from "next";

// Google ignores changeFrequency and priority, and only trusts lastModified
// when it is accurate. Pages that list Posts or Projects change when those
// do, so they carry the newest one's date. About and Contact have no such
// record, so they leave it out rather than claiming to change on every build.
export default function sitemap(): MetadataRoute.Sitemap {
  const allPosts = getPosts();
  const allProjects = getProjects();

  const dated = (path: string, date: string | undefined) => ({
    url: getBaseUrl(path),
    ...(date && { lastModified: new Date(date) }),
  });

  const staticPages = [
    dated("/", latestUpdate([...allPosts, ...allProjects])),
    dated("/about", undefined),
    dated("/projects", latestUpdate(allProjects)),
    dated("/blog", latestUpdate(allPosts)),
    // "/shoutouts" is left out until its embedded tweets load again: they
    // currently all render as "Tweet not found".
    dated("/contact", undefined),
  ];

  const posts = allPosts.filter(isSearchIndexed).map((post) => ({
    url: getBaseUrl(`/blog/post/${post.slug}`),
    lastModified: new Date(lastUpdated(post)),
  }));

  const projects = allProjects.filter(isSearchIndexed).map((project) => ({
    url: getBaseUrl(`/projects/${project.slug}`),
    lastModified: new Date(lastUpdated(project)),
  }));

  return [...staticPages, ...posts, ...projects];
}
