import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const categorySchema = z.object({
  title: z.string().trim().min(2).max(80),
  icon: z.enum(["Activity", "Blocks", "Code2", "Database", "Globe2", "LayoutTemplate", "ShoppingBag", "Workflow"]),
  visible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(1000).default(0),
});
const skillSchema = z.object({
  categoryId: z.string().min(1).max(64),
  name: z.string().trim().min(1).max(60),
});

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const categories = await prisma.skillCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { skills: { orderBy: { sortOrder: "asc" } } },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Unable to load skill categories:", error);
    return NextResponse.json({ error: "Could not load skill categories." }, { status: 500 });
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
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the category details and try again." }, { status: 400 });
  }
  try {
    const category = await prisma.skillCategory.create({ data: parsed.data });
    revalidatePath("/");
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Unable to create skill category:", error);
    return NextResponse.json({ error: "Could not create the category." }, { status: 500 });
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
  const parsed = skillSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the skill details and try again." }, { status: 400 });
  }
  try {
    const category = await prisma.skillCategory.findUnique({
      where: { id: parsed.data.categoryId },
      select: { _count: { select: { skills: true } } },
    });
    if (!category) {
      return NextResponse.json({ error: "Choose an existing skill category." }, { status: 404 });
    }
    const skill = await prisma.skill.create({
      data: {
        ...parsed.data,
        sortOrder: category._count.skills,
      },
    });
    revalidatePath("/");
    return NextResponse.json({ skill }, { status: 201 });
  } catch (error) {
    console.error("Unable to create skill:", error);
    return NextResponse.json({ error: "Could not create the skill." }, { status: 500 });
  }
}
