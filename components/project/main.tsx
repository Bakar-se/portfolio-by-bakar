import Card from "@/components/ui/card";
import DraftBadge from "@/components/ui/draft-badge";
import { getProjectHref, type Project } from "@/lib/content";
import { projectImageAlt } from "@/lib/content-rules";
import Image from "next/image";
import Link from "next/link";
import { FC } from "react";
import { FadeUp } from "../ui/animations/fade-up";
import { MotionEffect } from "../ui/animations/motion-effect";
import BrowserWrapper from "./browser";
import LinkButtons from "./link-buttons";
import Stack from "./stack";

interface Props {
  project: Project;
  className?: string;
}

/** A tiny blurred placeholder shown while a screenshot loads. */
const BLUR_PLACEHOLDER = `data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z2Rlc2MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB0ZXh0AAAAAElYAABYWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDABQODxIPDRQSEBIXFRQdHx4eHRoaHSQtJSAyVC08MTY3LjIyOUFTRjo/Tj4yMkhiSk46NjVBQVRAQkBAQEBAQED/2wBDAR4eHh0aHTQaGjRAOC40QEA0QEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQED/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=`;

/**
 * The Project's screenshot at its real size, so it keeps its shape at every
 * width. Not `priority`: on the home page the cards sit below the intro.
 */
const ProjectImage: FC<{ project: Project }> = ({ project }) => (
  <Image
    className="z-1 mx-auto block h-auto max-w-full grayscale group-hover:grayscale-0"
    src={project.image}
    alt={projectImageAlt(project)}
    width={project.imageSize.width}
    height={project.imageSize.height}
    quality={85}
    placeholder="blur"
    blurDataURL={BLUR_PLACEHOLDER}
    sizes="(max-width: 1024px) 100vw, 1024px"
  />
);

const ProjectItem: FC<Props> = ({ project, className }) => {
  const href = getProjectHref(project);

  return (
    <FadeUp delay={0.6} duration={0.3}>
      <Card className={className}>
        <MotionEffect
          fade
          blur="10px"
          delay={0.5}
          transition={{
            duration: 0.5,
            ease: "easeInOut",
          }}
          inView
        >
          <article className="z-1 mx-auto mt-4 gap-x-4 px-8 py-4 pb-3 text-center sm:px-10 sm:pb-0">
            {project.draft && <DraftBadge className="mb-3" />}
            <h2 className="text-accent-foreground text-3xl font-bold tracking-tight text-pretty sm:text-4xl">
              <Link href={href} className="hover:underline">
                {project.title}
              </Link>
            </h2>

            <Stack stack={project.stack} className="mx-auto mt-4" />

            {project.description && (
              <p className="text-foreground mx-auto mt-4 max-w-prose text-lg leading-relaxed text-pretty">
                {project.description}
              </p>
            )}

            <LinkButtons
              projectTitle={project.title}
              caseStudyUrl={project.hasCaseStudy ? href : undefined}
              githubUrl={project.githubUrl}
              liveDemoUrl={project.webUrl ?? project.youtubeUrl}
            />
          </article>
        </MotionEffect>
        <div className="mt-6 px-8">
          <Link
            href={href}
            className="group"
            aria-label={
              project.hasCaseStudy
                ? `Read the ${project.title} case study`
                : `View ${project.title}`
            }
          >
            <BrowserWrapper>
              <ProjectImage project={project} />
            </BrowserWrapper>
          </Link>
        </div>
      </Card>
    </FadeUp>
  );
};

export default ProjectItem;
