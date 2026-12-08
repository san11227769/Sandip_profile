import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const slugSchema = z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(2).max(600),
  problem: z.string().trim().min(2).max(3000),
  solution: z.string().trim().min(2).max(5000),
  results: z.array(z.string().trim().min(1).max(120)).max(8),
  technologies: z.array(z.string().trim().min(1).max(50)).max(16),
  filter: z.enum(["Web apps", "E-commerce", "Corporate"]),
  imageAlt: z.string().trim().min(2).max(180),
  imageId: z.string().min(1).max(64).nullable(),
  fallbackImage: z.string().startsWith("/").max(255).default("/images/insightpro-dashboard.jpg"),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(1000).default(0),
});

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const records = await prisma.project.findMany({
      orderBy: { sortOrder: "asc" },
      include: { image: { select: { id: true, fileName: true } } },
    });
    return NextResponse.json({ records });
  } catch (error) {
    console.error("Unable to load admin projects:", error);
    return NextResponse.json({ error: "Could not load projects." }, { status: 500 });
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
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`)
      .join("; ");
    return NextResponse.json({ error: `Check the project fields: ${issues}` }, { status: 400 });
  }
  try {
    const record = await prisma.project.create({ data: parsed.data });
    revalidatePath("/");
    revalidatePath(`/projects/${record.slug}`);
    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error("Unable to create project:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That project slug is already in use." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not create the project." }, { status: 500 });
  }
}
