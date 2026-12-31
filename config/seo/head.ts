import type { HeadType } from "@/types";

/**
 * Title and description for each top-level page. Each title is the page's full
 * title in search results and Share Cards, used as-is: aim for 50–60
 * characters, and keep descriptions under about 155.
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
      "Almost 5 years as a full-stack software engineer building SaaS and AI products: where I've worked, and the tools I build with.",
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
    description:
      "SaaS, POS and AI products I've built as a full-stack engineer, from Next.js and NestJS apps to LangGraph agents, with the stack behind each.",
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
      "Questions, work, or just saying hi: email me, message me on WhatsApp or book a call, and I'll get back to you.",
    slug: "/contact",
  },
];

export default HEAD;
