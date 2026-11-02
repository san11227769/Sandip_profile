import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { defaultSiteSettings, defaultSiteCopy, defaultSkillCategories } from "../src/lib/portfolio-defaults";
import { projects } from "../src/lib/portfolio-data";

const prisma = new PrismaClient();

const seedImages = [
  { id: "seed-image-profile", fileName: "sandip-profile.jpg", fallback: "/images/sandip-profile.jpg" },
  { id: "seed-image-insightpro", fileName: "insightpro-dashboard.jpg", fallback: "/images/insightpro-dashboard.jpg" },
  { id: "seed-image-aura", fileName: "aura-store.jpg", fallback: "/images/aura-store.jpg" },
  { id: "seed-image-nesora", fileName: "nesora-platform.jpg", fallback: "/images/nesora-platform.jpg" },
];

async function seed() {
  for (const image of seedImages) {
    const data = await readFile(resolve(process.cwd(), "public", image.fallback.slice(1)));
    await prisma.mediaAsset.upsert({
      where: { id: image.id },
      create: {
        id: image.id,
        fileName: image.fileName,
        mimeType: "image/jpeg",
        size: data.byteLength,
        data,
      },
      update: {},
    });
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: { ...defaultSiteSettings, profileImageId: seedImages[0].id },
    update: {},
  });

  for (const category of defaultSkillCategories) {
    await prisma.skillCategory.upsert({
      where: { id: category.id },
      create: {
        id: category.id,
        title: category.title,
        icon: category.icon,
        visible: category.visible,
        sortOrder: category.sortOrder,
        skills: {
          create: category.skills.map((name, sortOrder) => ({ name, sortOrder })),
        },
      },
      update: {},
    });
  }

  for (const [index, project] of projects.entries()) {
    const imageId = seedImages[index + 1].id;
    await prisma.project.upsert({
      where: { slug: project.slug },
      create: {
        slug: project.slug,
        title: project.title,
        category: project.category,
        summary: project.summary,
        problem: project.problem,
        solution: project.solution,
        results: project.results,
        technologies: project.technologies,
        filter: project.filter,
        imageAlt: project.imageAlt,
        imageId,
        fallbackImage: project.image,
        sortOrder: index,
      },
      update: {},
    });
  }

  await prisma.siteCopy.createMany({
    data: Object.entries(defaultSiteCopy).map(([key, value]) => ({ key, value })),
    skipDuplicates: true,
  });

  console.info("Portfolio content and starter media are ready.");
}

seed()
  .catch((error: unknown) => {
    console.error("Portfolio seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
