import { join, posix } from "node:path";
import AUTHOR from "@/config/seo/author";
import { remarkContentAssets, resolveAssetUrl } from "@/lib/content-assets.mjs";
import { hasCaseStudy, postCover, projectCover } from "@/lib/content-rules";
import { remarkDemoteH1 } from "@/lib/remark-demote-h1";
import { slugify } from "@/lib/utils";
import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import { transformMDX } from "@fumadocs/content-collections/configuration";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import sharp from "sharp";
import { rehypeParseCodeBlocks } from "./shiki-rehype.mjs";

type ContentMeta = {
  directory: string;
  fileName: string;
  filePath: string;
  path: string;
};

/**
 * Where a document lives and what it is called on the site. A document is
 * either `<slug>/index.md` (with its images beside it) or a bare `<slug>.md`.
 */
function locate(collection: "posts" | "projects", meta: ContentMeta) {
  // content-collections reports native separators; the site needs `/`.
  const toPosix = (path: string) => path.replace(/\\/g, "/");
  const isIndex = /^index\.mdx?$/.test(meta.fileName);
  const slug = toPosix(isIndex ? meta.directory : meta.path);
  const documentDir = posix.join(collection, toPosix(meta.directory));
  return {
    slug,
    documentDir,
    sourcePath: `content/${collection}/${toPosix(meta.filePath)}`,
  };
}

/**
 * Drafts are only shown in `next dev`, so production builds skip compiling
 * their bodies: an unfinished Draft can't break a deploy, and its images
 * (which aren't copied to `public/` in production) are never looked up.
 */
const compileDrafts =
  process.argv.slice(2).find((arg) => !arg.startsWith("-")) === "dev";

function bodyToCompile<D extends { draft: boolean; content: string }>(doc: D) {
  return doc.draft && !compileDrafts ? { ...doc, content: "" } : doc;
}

/** Name the file in compile errors, so a stray `{` or `<` is easy to find. */
async function compiling<T>(sourcePath: string, run: () => Promise<T>) {
  try {
    return await run();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to compile ${sourcePath}: ${reason}`);
  }
}

const posts = defineCollection({
  name: "posts",
  directory: "content/posts",
  include: ["**/*.md", "**/*.mdx"],
  schema: (z) => ({
    title: z.string(),
    /** The full search-result title, 50–60 characters. Optional. */
    seoTitle: z.string().nullish(),
    description: z.string(),
    /** The cover image's file name. Leave it out to use the Post's Share Card. */
    image: z.string().nullish(),
    author: z.string().default(AUTHOR.name),
    authorAvatar: z.string().default(AUTHOR.avatar),
    date: z.string(),
    /** When the Post last changed meaningfully, if after `date`. */
    updated: z.string().optional(),
    category: z.string(),
    tags: z.array(z.string()),
    draft: z.boolean().default(false),
    /** Keep this Post out of search results, while it stays on the site. */
    noindex: z.boolean().default(false),
    /** The slug of the Project this Post is about, if any. */
    project: z.string().optional(),
  }),
  transform: async (document, context) => {
    const { slug, documentDir, sourcePath } = locate("posts", document._meta);

    if (document.project) {
      const projectSlugs = context
        .documents(projects)
        .map((project) => locate("projects", project._meta).slug);
      if (!projectSlugs.includes(document.project)) {
        throw new Error(
          `${sourcePath} says it is about project "${document.project}", but there is no such Project. Known projects: ${projectSlugs.join(", ")}`,
        );
      }
    }

    const transformed = await compiling(sourcePath, () =>
      transformMDX(bodyToCompile(document), context, {
        remarkPlugins: (plugins) => [
          [remarkContentAssets, { documentDir }],
          remarkDemoteH1,
          ...plugins,
        ],
        rehypePlugins: (plugins) => [
          ...plugins,
          rehypeParseCodeBlocks,
          [
            rehypeAutolinkHeadings,
            {
              properties: {
                className: ["anchor"],
              },
            },
          ],
        ],
      }),
    );

    const regXHeader = /^(?:[\n\r]|)(?<flag>#{1,6})\s+(?<content>.+)/gm;
    const headings = Array.from(document.content.matchAll(regXHeader)).map(
      ({ groups }) => {
        const flag = groups?.flag;
        const content = groups?.content;
        return {
          level: flag?.length,
          text: content,
          slug: slugify(content ?? "#"),
        };
      },
    );

    return {
      ...transformed,
      slug,
      /** The folder relative to `content/`, for resolving the Post's images. */
      documentDir,
      image: postCover(document.image, slug, (image) =>
        resolveAssetUrl(image, documentDir),
      ),
      headings,
    };
  },
});

const projects = defineCollection({
  name: "projects",
  directory: "content/projects",
  include: ["**/*.md", "**/*.mdx"],
  schema: (z) => ({
    title: z.string(),
    /** The full search-result title, 50–60 characters. Optional. */
    seoTitle: z.string().nullish(),
    /** One sentence for the Case Study page, meta description and Share Card. */
    description: z.string().optional(),
    stack: z.array(z.string()),
    date: z.string(),
    /** When the Project Page last changed meaningfully, if after `date`. */
    updated: z.string().optional(),
    /** A screenshot's file name. Leave it out to show a generated card. */
    image: z.string().nullish(),
    /** What the screenshot shows, for screen readers and image search. Optional. */
    imageAlt: z.string().nullish(),
    featured: z.boolean(),
    draft: z.boolean().default(false),
    /** Keep this Project Page out of search results, while it stays on the site. */
    noindex: z.boolean().default(false),
    webUrl: z.string().nullable(),
    youtubeUrl: z.string().nullable(),
    githubUrl: z.string().nullable(),
  }),
  transform: async (document, context) => {
    const { slug, documentDir, sourcePath } = locate(
      "projects",
      document._meta,
    );

    const mdx = await compiling(sourcePath, () =>
      compileMDX(context, bodyToCompile(document), {
        remarkPlugins: [[remarkContentAssets, { documentDir }]],
        rehypePlugins: [rehypeParseCodeBlocks],
      }),
    );

    return {
      ...document,
      slug,
      image: projectCover(document.image, slug, (image) =>
        resolveAssetUrl(image, documentDir),
      ),
      imageSize: await projectImageSize(document.image, documentDir),
      /** Whether the Project has its own screenshot, not a generated card. */
      hasScreenshot: Boolean(document.image?.trim()),
      mdx,
      hasCaseStudy: hasCaseStudy(document),
    };
  },
});

/**
 * A Project image's real size, so pages can reserve the right space for it.
 * A Project without its own image shows a generated card, 1200 × 630.
 */
async function projectImageSize(
  image: string | null | undefined,
  documentDir: string,
): Promise<{ width: number; height: number }> {
  const card = { width: 1200, height: 630 };
  if (!image?.trim()) return card;
  try {
    const { width, height } = await sharp(
      join("content", documentDir, image.trim()),
    ).metadata();
    return width && height ? { width, height } : card;
  } catch {
    return card;
  }
}

export default defineConfig({
  collections: [posts, projects],
});
