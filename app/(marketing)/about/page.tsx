import Footer from "@/components/footer/main";
import Header from "@/components/header/main";
import Heading from "@/components/heading/main";
import { JsonLd } from "@/components/json-ld";
import { FadeUp } from "@/components/ui/animations/fade-up";
import { MotionEffect } from "@/components/ui/animations/motion-effect";
import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import MainTitle from "@/components/ui/main-title";
import { EXPERIENCE, SKILLS } from "@/config/resume";
import { profilePageJsonLd } from "@/lib/json-ld";
import { getPageHead, pageMetadata } from "@/lib/metadata";
import {
  ArrowUpRightIcon,
  CheckIcon,
  PaperclipIcon as FileIcon,
} from "lucide-react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const PAGE = "About";
const page = getPageHead(PAGE);

export const metadata: Metadata = pageMetadata(PAGE);

export default async function AboutPage() {
  return (
    <div>
      <JsonLd data={profilePageJsonLd()} />
      <Header />
      <main>
        <Heading variant="default">
          <MotionEffect
            fade
            blur="10px"
            transition={{
              duration: 0.5,
              ease: "easeInOut",
            }}
            inView
          >
            <MainTitle
              title={page.page}
              description={page.description}
              className="mx-auto mt-6 mb-14 max-w-3xl px-4 sm:px-6 lg:px-8"
            />
          </MotionEffect>
        </Heading>

        <div className="border-border bg-background relative min-h-[50vh] max-w-full border-t">
          <div className="relative mx-auto -mt-10 max-w-3xl items-center px-4 sm:px-6 lg:px-8">
            <FadeUp delay={0.6} duration={0.3}>
              <Card className="mb-6 overflow-hidden">
                <div className="shrink-0">
                  <Image
                    alt="Muhammad Abu Bakar"
                    src="/images/cover-photo.jpg"
                    width={1200}
                    height={630}
                    sizes="(max-width: 768px) 100vw, 768px"
                    quality={90}
                    className="h-128 w-full object-cover"
                    priority
                  />
                </div>

                <div className="relative mx-auto flex max-w-3xl flex-col px-8 pt-6 pb-8 text-pretty sm:px-14">
                  <div className="flex items-center justify-center sm:justify-start">
                    <MotionEffect
                      fade
                      blur="10px"
                      delay={0.7}
                      transition={{
                        duration: 0.5,
                        ease: "easeInOut",
                      }}
                      inView
                    >
                      <h2 className="text-accent-foreground w-full text-center text-3xl font-semibold tracking-tight sm:w-auto sm:text-left">
                        Why Hire Bakar?
                      </h2>
                    </MotionEffect>
                  </div>
                  <MotionEffect
                    fade
                    blur="10px"
                    delay={0.7}
                    transition={{
                      duration: 0.5,
                      ease: "easeInOut",
                    }}
                    inView
                  >
                    <article id="about-me" className="mt-4">
                      <p className="text-foreground w-full text-center text-lg sm:w-auto sm:text-left">
                        Here&apos;s Why He&apos;s the Perfect Addition to Your
                        Team!
                      </p>

                      <ul
                        role="list"
                        className="text-foreground wrap-everywhere mt-6 max-w-xl space-y-4"
                      >
                        <li className="flex items-center gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He is based in{" "}
                            <strong className="font-semibold">
                              Lahore, Pakistan
                            </strong>
                            , and is originally from Gujrat.
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He has a{" "}
                            <strong className="font-semibold">
                              Software Engineering degree
                            </strong>{" "}
                            (BS, 2018 – 2022) from the University of Gujrat in
                            Pakistan.
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He has{" "}
                            <strong className="font-semibold">
                              almost 5 years
                            </strong>{" "}
                            of experience building production{" "}
                            <strong className="font-semibold">SaaS</strong>,{" "}
                            <strong className="font-semibold">POS</strong> and{" "}
                            <strong className="font-semibold">AI</strong>{" "}
                            products.
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He works across{" "}
                            <strong className="font-semibold">
                              React/Next.js
                            </strong>
                            ,{" "}
                            <strong className="font-semibold">
                              Node.js/NestJS
                            </strong>
                            , <strong className="font-semibold">AWS</strong> and{" "}
                            <strong className="font-semibold">
                              LLM workflows
                            </strong>
                            .
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He is the{" "}
                            <strong className="font-semibold">
                              Lead Software Engineer
                            </strong>{" "}
                            at ExpertTutor, owning a production tutoring SaaS
                            end to end.
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He is building{" "}
                            <Link
                              href="https://kettlio.com"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold underline underline-offset-4"
                            >
                              Kettlio
                            </Link>
                            , a SaaS app that helps gym owners run their gym
                            management smoothly.
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He speaks{" "}
                            <strong className="font-semibold">English</strong>
                            {", "}
                            <strong className="font-semibold">Urdu</strong>
                            {", "} and{" "}
                            <strong className="font-semibold">Punjabi</strong>.
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            He learns ⚡fast, and is flexible with technologies.
                          </span>
                        </li>
                        <li className="flex gap-x-3">
                          <CheckIcon
                            aria-hidden="true"
                            className="text-primary mt-1 size-5 flex-none"
                          />
                          <span>
                            When he is not 🧑‍💻coding, he is watching movies.
                          </span>
                        </li>
                      </ul>
                    </article>
                  </MotionEffect>

                  <section id="experience" className="mt-12">
                    <h2 className="text-accent-foreground text-center text-2xl font-semibold tracking-tight sm:text-left">
                      Experience
                    </h2>
                    <ol className="border-border mt-6 space-y-8 border-l pl-6">
                      {EXPERIENCE.map((job) => (
                        <li
                          key={`${job.company}-${job.period}`}
                          className="relative"
                        >
                          <span
                            aria-hidden="true"
                            className="bg-primary ring-background absolute top-2 -left-[29px] size-2.5 rounded-full ring-4"
                          />
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                            <h3 className="text-foreground text-lg font-semibold">
                              {job.role}
                              <span className="text-muted-foreground font-normal">
                                {" "}
                                · {job.company}
                              </span>
                            </h3>
                            <p className="text-muted-foreground shrink-0 text-sm">
                              {job.period}
                            </p>
                          </div>
                          <ul className="text-foreground/90 mt-2 list-disc space-y-1.5 pl-5 text-[0.95rem]">
                            {job.highlights.map((highlight) => (
                              <li key={highlight}>{highlight}</li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section id="skills" className="mt-12">
                    <h2 className="text-accent-foreground text-center text-2xl font-semibold tracking-tight sm:text-left">
                      Skills
                    </h2>
                    <dl className="mt-6 space-y-5">
                      {SKILLS.map((group) => (
                        <div key={group.label}>
                          <dt className="text-foreground font-semibold">
                            {group.label}
                          </dt>
                          <dd className="mt-2 flex flex-wrap gap-2">
                            {group.skills.map((skill) => (
                              <span
                                key={skill}
                                className="border-border bg-accent/40 text-foreground/90 rounded-md border px-2 py-0.5 text-sm"
                              >
                                {skill}
                              </span>
                            ))}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  <div className="mt-8 flex w-full flex-col gap-3 sm:mx-auto sm:flex-row">
                    <Link
                      href="/files/CV.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="outline"
                        className="hover:ring-border cursor-pointer overflow-hidden rounded-lg px-5 py-2 [--liquid-button-color:var(--accent)] [background:_linear-gradient(var(--liquid-button-color)_0_0)_no-repeat_calc(200%-var(--liquid-button-fill,0%))_100%/200%_var(--liquid-button-fill,0.2em)] [transition:_background_0.3s_var(--liquid-button-delay,0s),_color_0.3s_var(--liquid-button-delay,0s),_background-position_0.3s_calc(0.3s_-_var(--liquid-button-delay,0s))] hover:ring-2 hover:[--liquid-button-delay:0.3s] hover:[--liquid-button-fill:100%]"
                      >
                        <FileIcon className="size-4" aria-hidden="true" />
                        Download Resume
                        <ArrowUpRightIcon
                          className="size-4"
                          aria-hidden="true"
                        />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </FadeUp>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
