// The image for a Project that has no screenshot yet: a card with its title
// and Stack, in the Share Card design. See `projectCover` in lib/content-rules.

import { getProject, getProjects } from "@/lib/content";
import { contentShareCard } from "@/lib/share-card";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return new Response("Not found", { status: 404 });

  return contentShareCard({
    kind: "Project",
    title: project.title,
    detail: project.stack.join("  ·  "),
  });
}
