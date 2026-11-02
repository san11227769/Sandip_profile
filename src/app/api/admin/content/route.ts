import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { defaultSiteCopy, defaultSiteSettings, siteCopyFields } from "@/lib/portfolio-defaults";
import { getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const siteSettingsSchema = z.object({
  heroBadge: z.string().trim().min(1).max(100).optional(),
  heroBlackText: z.string().trim().min(1).max(180).optional(),
  heroColorText: z.string().trim().min(1).max(180).optional(),
  heroDescription: z.string().trim().min(1).max(600).optional(),
  heroPrimaryCta: z.string().trim().min(1).max(60).optional(),
  heroSecondaryCta: z.string().trim().min(1).max(60).optional(),
  availabilityText: z.string().trim().min(1).max(100).optional(),
  profileImageId: z.string().min(1).max(64).nullable().optional(),
  profileTech: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  stat1Value: z.string().trim().min(1).max(30).optional(),
  stat1Label: z.string().trim().min(1).max(60).optional(),
  stat2Value: z.string().trim().min(1).max(30).optional(),
  stat2Label: z.string().trim().min(1).max(60).optional(),
  stat3Value: z.string().trim().min(1).max(30).optional(),
  stat3Label: z.string().trim().min(1).max(60).optional(),
  stat4Value: z.string().trim().min(1).max(30).optional(),
  stat4Label: z.string().trim().min(1).max(60).optional(),
});

const copyKeys = new Set<string>(siteCopyFields.map(({ key }) => key));
const socialUrlKeys = new Set(["githubUrl", "linkedinUrl"]);
const socialProfileUrlSchema = z.string().url().refine((value) => /^https?:\/\//i.test(value));
const bodySchema = z.object({
  settings: siteSettingsSchema.optional(),
  copy: z.record(z.string(), z.string().trim().min(1).max(1000)).optional(),
}).refine((body) => body.settings || body.copy, {
  message: "No editable content was supplied.",
});

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const [settings, copyRows] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.siteCopy.findMany(),
    ]);
    const savedCopy = Object.fromEntries(copyRows.map(({ key, value }) => [key, value]));
    return NextResponse.json({
      settings: settings ?? defaultSiteSettings,
      copy: Object.fromEntries(
        siteCopyFields.map(({ key }) => [key, savedCopy[key] ?? defaultSiteCopy[key]]),
      ),
    });
  } catch (error) {
    console.error("Unable to load site content:", error);
    return NextResponse.json({ error: "Could not load site content." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was not accepted." }, { status: 403 });
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the content fields and try again." }, { status: 400 });
  }
  if (parsed.data.copy && Object.keys(parsed.data.copy).some((key) => !copyKeys.has(key))) {
    return NextResponse.json({ error: "Unknown site copy field." }, { status: 400 });
  }
  if (parsed.data.copy) {
    for (const [key, value] of Object.entries(parsed.data.copy)) {
      if (socialUrlKeys.has(key) && !socialProfileUrlSchema.safeParse(value).success) {
        return NextResponse.json({ error: "Social profile links must be valid HTTP or HTTPS URLs." }, { status: 400 });
      }
    }
  }

  try {
    const writes: Promise<unknown>[] = [];
    if (parsed.data.settings && Object.keys(parsed.data.settings).length) {
      writes.push(prisma.siteSettings.upsert({
        where: { id: "default" },
        create: { ...defaultSiteSettings, ...parsed.data.settings },
        update: parsed.data.settings,
      }));
    }
    if (parsed.data.copy && Object.keys(parsed.data.copy).length) {
      writes.push(prisma.$transaction(
        Object.entries(parsed.data.copy).map(([key, value]) =>
          prisma.siteCopy.upsert({
            where: { key },
            create: { key, value },
            update: { value },
          }),
        ),
      ));
    }
    await Promise.all(writes);
    revalidatePath("/");
    revalidatePath("/projects/[slug]", "page");
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Unable to save site content:", error);
    return NextResponse.json({ error: "Could not save site content." }, { status: 500 });
  }
}
