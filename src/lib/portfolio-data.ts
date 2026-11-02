import {
  Activity,
  Blocks,
  Code2,
  Database,
  Globe2,
  LayoutTemplate,
  ShoppingBag,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export const services: {
  title: string;
  problem: string;
  value: string;
  stack: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Business & corporate websites",
    problem:
      "Dated or slow websites can weaken a brand and fail to convert visitors into inquiries.",
    value:
      "High-performing, responsive corporate sites that establish trust and drive qualified leads.",
    stack: "Next.js / WordPress",
    icon: Globe2,
  },
  {
    title: "React & Next.js applications",
    problem:
      "Clunky, slow user interfaces in SaaS products frustrate users and cause churn.",
    value:
      "Fast SSR/SSG applications with modular components, thoughtful state management, and API integration.",
    stack: "React / TypeScript",
    icon: Blocks,
  },
  {
    title: "WordPress development",
    problem:
      "Bloated page-builder themes load slowly and break during regular plugin updates.",
    value:
      "Lightweight Gutenberg and ACF builds tailored to your editorial team and designed for reliable management.",
    stack: "WordPress / PHP",
    icon: LayoutTemplate,
  },
  {
    title: "Shopify & e-commerce",
    problem:
      "Generic online stores can lead to cart abandonment and low average order values.",
    value:
      "Custom Shopify themes, product experiences, checkout optimization, and app integrations.",
    stack: "Shopify / Liquid",
    icon: ShoppingBag,
  },
  {
    title: "Responsive UI & redesign",
    problem:
      "Poor mobile rendering and a disconnect between mockups and the browser hurt the experience.",
    value:
      "Pixel-conscious Figma-to-code builds with mobile-first layouts and accessibility in mind.",
    stack: "Figma / Tailwind",
    icon: Code2,
  },
  {
    title: "API & frontend performance",
    problem:
      "Poor Core Web Vitals and slow data fetching harm search rankings and user experience.",
    value:
      "Bundle and rendering optimization, API integration, and performance-focused frontend engineering.",
    stack: "Node.js / REST APIs",
    icon: Activity,
  },
];

export const projects = [
  {
    slug: "insightpro-analytics",
    category: "Web app / SaaS",
    title: "InsightPro — SaaS analytics dashboard",
    summary:
      "A responsive analytics experience that replaced a slow legacy dashboard with a real-time interface.",
    problem:
      "The client needed to replace a slow legacy dashboard that made it difficult for users to understand live product data.",
    solution:
      "As lead frontend developer, I built a responsive React and Next.js dashboard with interactive chart widgets, dark mode, and optimized REST API caching.",
    results: ["38% higher user retention", "52% faster page loads"],
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js"],
    image: "/images/insightpro-dashboard.jpg",
    imageAlt: "InsightPro analytics dashboard project preview",
    filter: "Web apps",
  },
  {
    slug: "aura-ecommerce",
    category: "Shopify / E-commerce",
    title: "Aura — luxury e-commerce store",
    summary:
      "A bespoke Shopify storefront for a premium skincare brand, designed for a smoother mobile shopping journey.",
    problem:
      "The skincare brand needed a distinctive storefront that matched its premium identity and made shopping easier on mobile.",
    solution:
      "I designed and developed a custom Liquid theme with an AJAX cart drawer, flexible product sections, and mobile performance improvements.",
    results: ["27% higher conversion", "18% higher average order value"],
    technologies: ["Shopify", "Liquid", "JavaScript", "Tailwind CSS"],
    image: "/images/aura-store.jpg",
    imageAlt: "Aura luxury e-commerce storefront project preview",
    filter: "E-commerce",
  },
  {
    slug: "nesora-enterprise",
    category: "Next.js / Corporate",
    title: "Nesora — B2B enterprise web platform",
    summary:
      "A multi-region corporate platform built to support a global rebrand and a stronger lead-generation journey.",
    problem:
      "Nesora needed to support a global rebrand and generate qualified leads across multiple regions.",
    solution:
      "As full-stack architect, I built a Next.js corporate platform with localized content, headless CMS integration, and streamlined lead routing.",
    results: ["140% more B2B leads", "99/100 Lighthouse score"],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Framer Motion"],
    image: "/images/nesora-platform.jpg",
    imageAlt: "Nesora corporate platform project preview",
    filter: "Corporate",
  },
];

export const expertise = [
  {
    title: "Frontend frameworks & UI",
    icon: Code2,
    skills: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "HTML5 / CSS3",
      "JavaScript",
    ],
  },
  {
    title: "CMS & e-commerce",
    icon: ShoppingBag,
    skills: ["WordPress", "Shopify / Liquid", "Custom themes", "Headless CMS"],
  },
  {
    title: "Backend & database",
    icon: Database,
    skills: ["Node.js", "REST APIs", "PostgreSQL", "Prisma ORM"],
  },
  {
    title: "Design & workflow",
    icon: Workflow,
    skills: ["Figma to code", "Design systems", "Git / GitHub", "Vercel"],
  },
];

export const strengths = [
  {
    title: "Business-focused problem solving",
    text: "I prioritize features that drive revenue, reduce bounce rates, and improve customer onboarding.",
  },
  {
    title: "Clean, maintainable code",
    text: "Typed interfaces, isolated components, and clear conventions make the work easier to evolve.",
  },
  {
    title: "Responsive & accessible interfaces",
    text: "Mobile-first layouts and accessibility are part of the build—not a last-minute pass.",
  },
  {
    title: "Performance & SEO awareness",
    text: "Thoughtful rendering, optimized assets, structured content, and Core Web Vitals guide implementation.",
  },
  {
    title: "Clear, proactive communication",
    text: "Regular updates, transparent decisions, and early conversations help prevent surprises.",
  },
  {
    title: "Reliable project collaboration",
    text: "Comfortable collaborating with cross-functional teams, agency leads, designers, and product owners.",
  },
];

export const processSteps = [
  {
    title: "Discover",
    text: "Understand business goals, user needs, functional requirements, and project constraints.",
    deliverable: "Scope & requirements brief",
  },
  {
    title: "Plan",
    text: "Define page structure, technical architecture, component breakdown, and delivery milestones.",
    deliverable: "Architecture & milestones",
  },
  {
    title: "Build",
    text: "Develop the solution and share staging previews while checking the experience across devices.",
    deliverable: "Interactive staging site",
  },
  {
    title: "Launch",
    text: "Run production checks, connect the domain, and hand over a tested, documented codebase.",
    deliverable: "Live site & code handoff",
  },
];
