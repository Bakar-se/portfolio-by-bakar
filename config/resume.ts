/**
 * Work history and skills shown on the About page. Keep in step with
 * public/files/CV.pdf.
 */

export type Experience = {
  company: string;
  role: string;
  period: string;
  highlights: string[];
};

export type SkillGroup = {
  label: string;
  skills: string[];
};

export const EXPERIENCE: Experience[] = [
  {
    company: "Kettlio",
    role: "Founder & Solo Developer",
    period: "2025 – Present",
    highlights: [
      "Building Kettlio, my own SaaS for gyms in Pakistan, covering members, fees, reminders and receipts; live in production and still in active development.",
      "Own the product end to end as its solo developer: product design, architecture, development and deployment.",
      "Built with Next.js, TypeScript, PostgreSQL, Prisma, NextAuth and TanStack Query, with Polar for subscription billing and web push notifications.",
    ],
  },
  {
    company: "ExpertTutor",
    role: "Lead Software Engineer",
    period: "Dec 2025 – Present",
    highlights: [
      "Sole engineer owning a production tutoring SaaS, including architecture, feature delivery, production support, code reviews, planning and stakeholder coordination.",
      "Delivered collaborative whiteboard improvements, announcements, RBAC and GDPR enhancements; resolved Stripe payment issues and aligned the Webflow marketing site with the app.",
      "Improved page-load performance by 1.5× through CDN-served images and reduced AWS costs by 40%, including automated cleanup of unused S3 files.",
    ],
  },
  {
    company: "Future Dev Solutions",
    role: "Senior Software Engineer",
    period: "May 2024 – Nov 2025",
    highlights: [
      "Delivered features and production support across Orby POS (now Fora), FERD.ai and Cashpier; led and reviewed work for 3 developers (1 web, 2 React Native).",
      "Built FERD.ai's AI design-system and website-generation workflow from architecture to delivery, collaborating with the AI lead, designer, PM and client.",
      "Developed Cashpier as a sole engineer, taking a Steam game-item marketplace from Figma designs through architecture, implementation and delivery.",
    ],
  },
  {
    company: "VisionvBird Technologies",
    role: "Full Stack Software Engineer",
    period: "Feb 2023 – Apr 2024",
    highlights: [
      "Built an HR operations CRM for employee records, salaries, leave, applications and onboarding, plus restaurant websites; began solo and later worked with a 3-person team.",
    ],
  },
  {
    company: "WittySol",
    role: "Junior Unity Game Developer",
    period: "Sep 2022 – Feb 2023",
    highlights: ["Basic game-development domain knowledge."],
  },
  {
    company: "Codek Technologies",
    role: "Front-end React Developer",
    period: "Feb 2021 – Jul 2021",
    highlights: [
      "Built reusable React components and integrated APIs for responsive user interfaces.",
    ],
  },
];

export const SKILLS: SkillGroup[] = [
  {
    label: "Frontend",
    skills: [
      "React",
      "Next.js",
      "React Native",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "TanStack Query",
    ],
  },
  {
    label: "Backend & Data",
    skills: [
      "Node.js",
      "NestJS",
      "Express",
      "REST APIs",
      "Socket.IO",
      "BullMQ",
      "RabbitMQ",
      "WebRTC",
      "MongoDB",
      "PostgreSQL",
      "Redis",
      "Prisma",
      "NextAuth",
      "Polar",
    ],
  },
  {
    label: "Cloud & DevOps",
    skills: [
      "AWS (ECS, EC2, S3, CloudFront, Route 53, VPC, IAM, ALB, DynamoDB)",
      "Docker",
      "SST",
      "Pulumi",
      "Vercel",
      "CI/CD",
    ],
  },
  {
    label: "AI & Tools",
    skills: [
      "OpenAI API",
      "OpenRouter",
      "LangChain",
      "LangGraph",
      "Gemini",
      "FAISS",
      "RAG",
      "Git",
      "GitHub",
      "Bitbucket",
      "Webflow",
      "Figma",
    ],
  },
];
