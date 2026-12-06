import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import {
  SOCIAL_LINKS_KEY,
  socialLinksFromLegacyCopy,
  socialLinkSchema,
  socialLinksSchema,
  type SocialLink,
} from "@/lib/social-links";

const createSchema = socialLinkSchema.omit({ id: true });
const updateSchema = socialLinkSchema.omit({ id: true }).extend({
  id: z.string().min(1).max(64),
});
const idSchema = z.object({ id: z.string().min(1).max(64) });

async function loadSocialLinks(): Promise<SocialLink[]> {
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

  const parsed = socialLinksSchema.safeParse(JSON.parse(savedLinks.value));
  if (!parsed.success) throw new Error("Saved footer social links are invalid.");
  return parsed.data;
}

async function saveSocialLinks(links: SocialLink[]) {
  await prisma.siteCopy.upsert({
    where: { key: SOCIAL_LINKS_KEY },
    create: { key: SOCIAL_LINKS_KEY, value: JSON.stringify(links) },
    update: { value: JSON.stringify(links) },
  });
  revalidatePath("/");
}

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    return NextResponse.json({ links: await loadSocialLinks() });
  } catch (error) {
    console.error("Unable to load footer social links:", error);
    return NextResponse.json({ error: "Could not load footer social links." }, { status: 500 });
  }
}

export async function POST(request: Request) {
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
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a name and a valid HTTP or HTTPS profile URL." }, { status: 400 });
  }

  try {
    const links = await loadSocialLinks();
    if (links.length >= 20) {
      return NextResponse.json({ error: "You can add up to 20 social links." }, { status: 400 });
    }
    const link = { ...parsed.data, id: randomUUID() };
    await saveSocialLinks([...links, link]);
    return NextResponse.json({ link }, { status: 201 });
  } catch (error) {
    console.error("Unable to create footer social link:", error);
    return NextResponse.json({ error: "Could not create the social link." }, { status: 500 });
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
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a name and a valid HTTP or HTTPS profile URL." }, { status: 400 });
  }

  try {
    const links = await loadSocialLinks();
    if (!links.some(({ id }) => id === parsed.data.id)) {
      return NextResponse.json({ error: "Social link not found." }, { status: 404 });
    }
    const link = parsed.data;
    await saveSocialLinks(links.map((item) => item.id === link.id ? link : item));
    return NextResponse.json({ link });
  } catch (error) {
    console.error("Unable to update footer social link:", error);
    return NextResponse.json({ error: "Could not update the social link." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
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
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose a social link to delete." }, { status: 400 });
  }

  try {
    const links = await loadSocialLinks();
    if (!links.some(({ id }) => id === parsed.data.id)) {
      return NextResponse.json({ error: "Social link not found." }, { status: 404 });
    }
    await saveSocialLinks(links.filter(({ id }) => id !== parsed.data.id));
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Unable to delete footer social link:", error);
    return NextResponse.json({ error: "Could not delete the social link." }, { status: 500 });
  }
}
