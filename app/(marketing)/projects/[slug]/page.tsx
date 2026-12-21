import SingleBlogPost from "@/components/blog/single-blog-post/main";
import Footer from "@/components/footer/main";
import Header from "@/components/header/main";
import Heading from "@/components/heading/main";
import { JsonLd } from "@/components/json-ld";
import BrowserWrapper from "@/components/project/browser";
import LinkButtons from "@/components/project/link-buttons";
import Stack from "@/components/project/stack";
import { MotionEffect } from "@/components/ui/animations/motion-effect";
import DraftBadge from "@/components/ui/draft-badge";
import MainTitle from "@/components/ui/main-title";
import ScrollToTopButton from "@/components/ui/scroll-to-top-button";
import AUTHOR from "@/config/seo/author";
import {
  describeProject,
  getFeaturedProjects,
  getPostsAbout,
  getProject,
  getProjectHref,
  getProjects,
  type Project,
} from "@/lib/content";
import { isSearchIndexed, projectImageAlt } from "@/lib/content-rules";
import { projectJsonLd } from "@/lib/json-ld";
import { projectPageTitle, SITE } from "@/lib/metadata";
import { getBaseUrl } from "@/lib/utils";
import { getMDXComponents } from "@/mdx-components";
import { MDXContent } from "@content-collections/mdx/react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const url = getBaseUrl(`/projects/${project.slug}`);
  const description = describeProject(project);
  // The full title, so a short name like "Kettlio" still says what it is
  // when shared. The Share Card image comes from opengraph-image.tsx.
  const title = projectPageTitle(project);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index: isSearchIndexed(project), follow: true },
    openGraph: {
      type: "article",
      locale: "en",
      siteName: SITE.name,
      url,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      site: AUTHOR.twitterAddress,
      creator: AUTHOR.twitterAddress,
      title,
      description,
    },
  };
}

/** Up to three other Featured Projects that are in search, to read next. */
function moreProjects(current: Project): Project[] {
  return getFeaturedProjects()
    .filter((project) => project.slug !== current.slug)
    .filter(isSearchIndexed)
    .slice(0, 3);
}

/** The Project Page: every Project has one, with its Case Study if written. */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const posts = getPostsAbout(project);
  const others = moreProjects(project);

  return (
    <Fragment>
      {isSearchIndexed(project) && (
        <JsonLd
          data={projectJsonLd({
            ...project,
            description: describeProject(project),
          })}
        />
      )}
      <Header />
      <main>
        <Heading variant="default">
          <MotionEffect
            fade
            blur="10px"
            transition={{ duration: 0.5, ease: "easeInOut" }}
            inView
          >
            {project.draft && (
              <div className="mt-6 flex justify-center">
                <DraftBadge />
              </div>
            )}
            <MainTitle
              title={project.title}
              description={describeProject(project)}
              className="mx-auto mt-6 mb-4 max-w-3xl px-4 sm:px-6 lg:px-8"
            />
            <Stack stack={project.stack} className="mx-auto mb-14 px-4" />
          </MotionEffect>
        </Heading>
        <div className="border-border bg-background relative min-h-[50vh] max-w-full border-t">
          <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
            <BrowserWrapper>
              <Image
                className="mx-auto h-auto max-w-full"
                src={project.image}
                alt={projectImageAlt(project)}
                width={project.imageSize.width}
                height={project.imageSize.height}
                priority
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </BrowserWrapper>
            <LinkButtons
              projectTitle={project.title}
              githubUrl={project.githubUrl}
              liveDemoUrl={project.webUrl ?? project.youtubeUrl}
            />

            {project.hasCaseStudy && (
              <article className="prose dark:prose-invert mx-auto mt-10">
                <MDXContent
                  code={project.mdx}
                  components={getMDXComponents()}
                />
              </article>
            )}

            {posts.length > 0 && (
              <section className="mt-16" aria-labelledby="related-posts">
                <h2
                  id="related-posts"
                  className="text-accent-foreground mb-6 text-2xl font-bold tracking-tight"
                >
                  Posts about {project.title}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {posts.map((post) => (
                    <SingleBlogPost key={post.slug} post={post} />
                  ))}
                </div>
              </section>
            )}

            {others.length > 0 && (
              <section className="mt-16" aria-labelledby="more-projects">
                <h2
                  id="more-projects"
                  className="text-accent-foreground mb-6 text-2xl font-bold tracking-tight"
                >
                  More projects
                </h2>
                <ul className="space-y-4">
                  {others.map((other) => (
                    <li key={other.slug}>
                      <Link
                        href={getProjectHref(other)}
                        className="text-accent-foreground font-semibold underline underline-offset-4"
                      >
                        {other.title}
                      </Link>
                      <p className="text-foreground mt-1">
                        {describeProject(other)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <p className="text-muted-foreground mt-12 text-sm">
              Built by {SITE.name}, a {SITE.headline.toLowerCase()}.{" "}
              <Link
                href="/about"
                className="text-accent-foreground font-medium underline underline-offset-4"
              >
                More about me
              </Link>{" "}
              or{" "}
              <Link
                href="/projects"
                className="text-accent-foreground font-medium underline underline-offset-4"
              >
                see all projects
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
      <Footer />
      <ScrollToTopButton />
    </Fragment>
  );
}
