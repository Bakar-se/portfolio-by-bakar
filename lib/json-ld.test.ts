import { describe, expect, it } from "vitest";
import {
  blogPostingJsonLd,
  personId,
  personJsonLd,
  profilePageJsonLd,
  projectJsonLd,
  websiteJsonLd,
} from "./json-ld";

const post = {
  title: "Hello",
  description: "A post",
  date: "2025-02-07",
  category: "Next.js",
  tags: ["Next.js", "React"],
  image: "/content-assets/posts/hello/cover.jpg",
  author: "Muhammad Abu Bakar",
};

describe("blogPostingJsonLd", () => {
  it("describes a Post as a BlogPosting with absolute URLs", () => {
    expect(blogPostingJsonLd(post, "hello")).toMatchObject({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: "Hello",
      url: "https://itsbakar.vercel.app/blog/post/hello",
      image: "https://itsbakar.vercel.app/content-assets/posts/hello/cover.jpg",
      datePublished: "2025-02-07",
      keywords: "Next.js, React",
    });
  });

  it("points its author and publisher at the site's Person", () => {
    const posting = blogPostingJsonLd(post, "hello");
    expect(posting.author).toMatchObject({ "@id": personId() });
    expect(posting.publisher).toMatchObject({ "@id": personId() });
  });

  it("names a guest author without claiming they are the site owner", () => {
    const posting = blogPostingJsonLd({ ...post, author: "Guest" }, "hello");
    expect(posting.author).toEqual({ "@type": "Person", name: "Guest" });
  });
});

describe("personJsonLd", () => {
  it("links every profile and keeps the email so people can reach out", () => {
    const person = personJsonLd();
    expect(person["@id"]).toBe("https://itsbakar.vercel.app/#person");
    expect(person.jobTitle).toBe("Full-Stack Software Engineer");
    expect(person.email).toBe("ironsamurai786@gmail.com");
    expect(person.sameAs).toEqual(
      expect.arrayContaining([
        "https://github.com/Bakar-se",
        "https://www.linkedin.com/in/its-bakar/",
      ]),
    );
  });

  it("claims no X profile, since the handle it used belongs to someone else", () => {
    const profiles: string[] = personJsonLd().sameAs;
    expect(profiles.filter((url) => /(x|twitter)\.com/.test(url))).toEqual([]);
  });
});

describe("websiteJsonLd and profilePageJsonLd", () => {
  it("refer to the Person rather than repeating it", () => {
    expect(websiteJsonLd().publisher).toEqual({ "@id": personId() });
    expect(profilePageJsonLd()).toMatchObject({
      "@type": "ProfilePage",
      url: "https://itsbakar.vercel.app/about",
      mainEntity: { "@id": personId() },
    });
  });
});

describe("projectJsonLd", () => {
  const project = {
    slug: "kettlio",
    title: "Kettlio",
    description: "A gym SaaS.",
    image: "/projects/kettlio/cover",
    date: "2026-12-19",
    stack: ["Next.js", "Prisma"],
    webUrl: "https://www.kettlio.com",
  };

  it("describes a Project as a CreativeWork made by the Person", () => {
    expect(projectJsonLd(project)).toMatchObject({
      "@type": "CreativeWork",
      url: "https://itsbakar.vercel.app/projects/kettlio",
      image: "https://itsbakar.vercel.app/projects/kettlio/cover",
      dateModified: "2026-12-19",
      keywords: "Next.js, Prisma",
      creator: { "@id": personId() },
      sameAs: "https://www.kettlio.com",
    });
  });

  it("leaves out sameAs when the Project has no live site", () => {
    expect(projectJsonLd({ ...project, webUrl: null })).not.toHaveProperty(
      "sameAs",
    );
  });
});
