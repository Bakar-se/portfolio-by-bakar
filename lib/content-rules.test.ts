import { describe, expect, it } from "vitest";
import {
  hasCaseStudy,
  isSearchIndexed,
  lastUpdated,
  latestUpdate,
  newestFirst,
  postCover,
  postsAbout,
  projectCover,
  projectImageAlt,
  visible,
} from "./content-rules";

describe("newestFirst", () => {
  it("orders by date, newest first", () => {
    const items = [
      { title: "Old", date: "2023-01-01" },
      { title: "New", date: "2025-06-01" },
      { title: "Middle", date: "2024-03-15" },
    ];
    expect(newestFirst(items).map((i) => i.title)).toEqual([
      "New",
      "Middle",
      "Old",
    ]);
  });

  it("breaks ties on the same date by title", () => {
    const items = [
      { title: "Bravo", date: "2023-07-01" },
      { title: "alpha", date: "2023-07-01" },
    ];
    expect(newestFirst(items).map((i) => i.title)).toEqual(["alpha", "Bravo"]);
  });

  it("does not mutate the input", () => {
    const items = [
      { title: "A", date: "2020-01-01" },
      { title: "B", date: "2021-01-01" },
    ];
    newestFirst(items);
    expect(items[0]!.title).toBe("A");
  });
});

describe("visible", () => {
  const items = [
    { title: "Live", draft: false },
    { title: "WIP", draft: true },
  ];

  it("hides Drafts when drafts are not shown", () => {
    expect(visible(items, { showDrafts: false }).map((i) => i.title)).toEqual([
      "Live",
    ]);
  });

  it("keeps Drafts when drafts are shown", () => {
    expect(visible(items, { showDrafts: true })).toHaveLength(2);
  });
});

describe("hasCaseStudy", () => {
  it("is true when the Project has body text", () => {
    expect(hasCaseStudy({ content: "\n## The problem\n\nWords." })).toBe(true);
  });

  it("is false for an empty or whitespace-only body", () => {
    expect(hasCaseStudy({ content: "" })).toBe(false);
    expect(hasCaseStudy({ content: "\r\n  \n" })).toBe(false);
  });
});

describe("postsAbout", () => {
  it("returns only the Posts linked to the Project", () => {
    const posts = [
      { title: "A", project: "brain-wave" },
      { title: "B" },
      { title: "C", project: "slite" },
      { title: "D", project: "brain-wave" },
    ];
    expect(postsAbout(posts, "brain-wave").map((p) => p.title)).toEqual([
      "A",
      "D",
    ]);
  });
});

describe("lastUpdated", () => {
  it("is the updated date when there is one", () => {
    expect(lastUpdated({ date: "2025-01-01", updated: "2025-06-01" })).toBe(
      "2025-06-01",
    );
  });

  it("falls back to the publish date", () => {
    expect(lastUpdated({ date: "2025-01-01" })).toBe("2025-01-01");
  });
});

describe("latestUpdate", () => {
  it("is the newest change across all the items", () => {
    expect(
      latestUpdate([
        { date: "2025-03-01" },
        { date: "2025-01-01", updated: "2025-09-01" },
        { date: "2025-05-01" },
      ]),
    ).toBe("2025-09-01");
  });

  it("is undefined when there is nothing to date", () => {
    expect(latestUpdate([])).toBeUndefined();
  });
});

describe("postCover", () => {
  const resolve = (image: string) => `/content-assets/posts/hello/${image}`;

  it("uses the Post's own image when it has one", () => {
    expect(postCover("cover.jpg", "hello", resolve)).toBe(
      "/content-assets/posts/hello/cover.jpg",
    );
  });

  it("falls back to the Post's Share Card when it has none", () => {
    for (const image of [undefined, null, "", "  "]) {
      expect(postCover(image, "hello", resolve)).toBe(
        "/blog/post/hello/opengraph-image",
      );
    }
  });
});

describe("projectCover", () => {
  const resolve = (image: string) => `/content-assets/projects/shop/${image}`;

  it("uses the Project's own screenshot when it has one", () => {
    expect(projectCover("shot.png", "shop", resolve)).toBe(
      "/content-assets/projects/shop/shot.png",
    );
  });

  it("falls back to the generated card when it has none", () => {
    for (const image of [undefined, null, ""]) {
      expect(projectCover(image, "shop", resolve)).toBe("/projects/shop/cover");
    }
  });
});

describe("isSearchIndexed", () => {
  it("indexes by default", () => {
    expect(isSearchIndexed({})).toBe(true);
    expect(isSearchIndexed({ noindex: false })).toBe(true);
  });

  it("keeps out of search when noindex is on", () => {
    expect(isSearchIndexed({ noindex: true })).toBe(false);
  });
});

describe("projectImageAlt", () => {
  it("uses the Project's own alt text when it has one", () => {
    expect(
      projectImageAlt({
        title: "Shop",
        imageAlt: "  The Shop checkout page  ",
        hasScreenshot: true,
      }),
    ).toBe("The Shop checkout page");
  });

  it("calls a screenshot a screenshot", () => {
    expect(projectImageAlt({ title: "Shop", hasScreenshot: true })).toBe(
      "Screenshot of Shop",
    );
  });

  it("doesn't call the generated card a screenshot", () => {
    expect(projectImageAlt({ title: "Shop", hasScreenshot: false })).toBe(
      "Shop project card listing its stack",
    );
  });
});
