import { defaultSiteCopy, defaultSiteSettings } from "@/lib/portfolio-defaults";
import { expertise, projects as fallbackProjects } from "@/lib/portfolio-data";
import {
  SOCIAL_LINKS_KEY,
  socialLinksFromLegacyCopy,
  socialLinksSchema,
} from "@/lib/social-links";
import { prisma } from "@/lib/prisma";

export async function getPortfolioSettings() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    include: { profileImage: { select: { id: true } } },
  });
  return settings ?? { ...defaultSiteSettings, profileImage: null };
}

export async function getPortfolioSkills() {
  const categories = await prisma.skillCategory.findMany({
    where: { visible: true },
    orderBy: { sortOrder: "asc" },
    include: {
      skills: {
        where: { visible: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true },
      },
    },
  });
  if (categories.length) {
    return categories.map(({ id, title, icon, sortOrder, skills }) => ({
      id,
      title,
      icon,
      sortOrder,
      skills,
    }));
  }
  if (await prisma.skillCategory.count()) return [];

  return expertise.map((category, sortOrder) => ({
    id: `fallback-${sortOrder}`,
    title: category.title,
    icon: ["Code2", "ShoppingBag", "Database", "Workflow"][sortOrder] ?? "Code2",
    visible: true,
    sortOrder,
    skills: category.skills.map((name, index) => ({
      id: `${sortOrder}-${index}`,
      name,
    })),
  }));
}

export async function getPortfolioProjects() {
  const projects = await prisma.project.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    include: { image: { select: { id: true } } },
  });
  if (projects.length) {
    return projects.map((project) => ({
      ...project,
      imageUrl: project.imageId ? `/api/media/${project.imageId}` : project.fallbackImage,
    }));
  }
  if (await prisma.project.count()) return [];
  return fallbackProjects.map((project, sortOrder) => ({
    id: `fallback-${project.slug}`,
    ...project,
    published: true,
    sortOrder,
    imageId: null,
    imageUrl: project.image,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  }));
}

export async function getSiteCopy() {
  const savedCopy = await prisma.siteCopy.findMany();
  const copy = { ...defaultSiteCopy };
  for (const entry of savedCopy) {
    if (Object.hasOwn(copy, entry.key)) {
      copy[entry.key as keyof typeof copy] = entry.value;
    }
  }
  return copy;
}

export async function getPortfolioSocialLinks() {
  const savedLinks = await prisma.siteCopy.findUnique({
    where: { key: SOCIAL_LINKS_KEY },
    select: { value: true },
  });
  if (!savedLinks) {
    const legacyLinks = await prisma.siteCopy.findMany({
      where: { key: { in: ["githubUrl", "githubLabel", "linkedinUrl", "linkedinLabel"] } },
      select: { key: true, value: true },
    });
    return socialLinksFromLegacyCopy(legacyLinks);
  }

  let value: unknown;
  try {
    value = JSON.parse(savedLinks.value);
  } catch (error) {
    console.error("Unable to parse footer social links:", error);
    throw new Error("Footer social links contain invalid saved data.");
  }

  const parsed = socialLinksSchema.safeParse(value);
  if (!parsed.success) {
    console.error("Invalid footer social links:", parsed.error);
    throw new Error("Footer social links contain invalid saved data.");
  }
  return parsed.data;
}

export async function getPortfolioProject(slug: string) {
  const project = await prisma.project.findUnique({
    where: { slug, published: true },
    include: { image: { select: { id: true } } },
  });
  if (project) {
    return {
      ...project,
      imageUrl: project.imageId ? `/api/media/${project.imageId}` : project.fallbackImage,
    };
  }
  if (await prisma.project.count()) return null;
  const fallback = fallbackProjects.find((item) => item.slug === slug);
  return fallback ? { ...fallback, imageUrl: fallback.image } : null;
}
