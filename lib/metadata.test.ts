import { describe, expect, it } from "vitest";
import { pageMetadata, projectPageTitle } from "./metadata";

describe("pageMetadata", () => {
  it("gives the page its own Share Card, not the home page's", () => {
    const metadata = pageMetadata("Projects");

    expect(metadata.alternates?.canonical).toBe(
      "https://itsbakar.vercel.app/projects",
    );
    expect(metadata.openGraph).toMatchObject({
      url: "https://itsbakar.vercel.app/projects",
      title: "Projects by Muhammad Abu Bakar: SaaS, POS and AI Products",
      description:
        "SaaS, POS and AI products I've built as a full-stack engineer, from Next.js and NestJS apps to LangGraph agents, with the stack behind each.",
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Projects by Muhammad Abu Bakar: SaaS, POS and AI Products",
      description:
        "SaaS, POS and AI products I've built as a full-stack engineer, from Next.js and NestJS apps to LangGraph agents, with the stack behind each.",
    });
  });

  it("uses the site Share Card image, since setting openGraph drops the inherited one", () => {
    const metadata = pageMetadata("About");

    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({
        url: "/opengraph-image",
        width: 1200,
        height: 630,
      }),
    ]);
    expect(metadata.twitter?.images).toEqual([
      expect.objectContaining({ url: "/twitter-image" }),
    ]);
  });

  it("throws for a page missing from the SEO config", () => {
    expect(() => pageMetadata("Nope")).toThrow(/No SEO entry/);
  });
});

describe("projectPageTitle", () => {
  it("uses the Project's own seoTitle when it has one", () => {
    expect(
      projectPageTitle({
        title: "Kettlio",
        seoTitle: "Kettlio: Gym SaaS · Me",
        hasCaseStudy: false,
      }),
    ).toBe("Kettlio: Gym SaaS · Me");
  });

  it("spells out what a short-named Project is and who built it", () => {
    expect(projectPageTitle({ title: "Kettlio", hasCaseStudy: false })).toBe(
      "Kettlio · Project by Muhammad Abu Bakar",
    );
    expect(projectPageTitle({ title: "Kettlio", hasCaseStudy: true })).toBe(
      "Kettlio · Case Study by Muhammad Abu Bakar",
    );
  });

  it("drops words rather than run past 60 characters", () => {
    const title = "AI Customer Support Agent Demo";
    expect(projectPageTitle({ title, hasCaseStudy: false })).toBe(
      `${title} · Muhammad Abu Bakar`,
    );
    const long = "FERD AI - an AI-powered design-system SaaS platform";
    expect(projectPageTitle({ title: long, hasCaseStudy: true })).toBe(
      `${long} · Bakar`,
    );
  });
});
