import type { HeadType } from "@/types";

/**
 * Title and description for each top-level page. Each title is the page's full
 * title in search results and Share Cards, used as-is: aim for 50–60
 * characters, and keep descriptions under about 125.
 */
const HEAD: HeadType[] = [
  {
    page: "Home",
    title: "Muhammad Abu Bakar · Full-Stack Engineer for SaaS and AI",
    description:
      "Full-stack engineer building production SaaS, POS and AI products with React/Next.js, NestJS, AWS and LLM workflows.",
    slug: "/",
  },
  {
    page: "About",
    title: "About Muhammad Abu Bakar, Full-Stack Software Engineer",
    description:
      "Who I am, where I've worked over almost 5 years as a software engineer, and the tools I build with.",
    slug: "/about",
  },
  {
    page: "Blog",
    title: "Blog by Muhammad Abu Bakar: Next.js, React and Tailwind",
    description:
      "Posts on Next.js, React, Tailwind CSS and whatever else I'm learning as a software engineer.",
    slug: "/blog",
  },
  {
    page: "Projects",
    title: "Projects by Muhammad Abu Bakar: SaaS, POS and AI Products",
    description: "Things I've built, and the stack behind each one.",
    slug: "/projects",
  },
  {
    page: "Shoutouts",
    title: "Shoutouts: What People Say About Muhammad Abu Bakar",
    description:
      "Posts people have shared about my work. Give me a shoutout and I'll feature yours here.",
    slug: "/shoutouts",
  },
  {
    page: "Contact",
    title: "Contact Muhammad Abu Bakar, Full-Stack Software Engineer",
    description:
      "Questions, work, or just saying hi: send me a message and I'll get back to you.",
    slug: "/contact",
  },
];

export default HEAD;
