import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };
const slugSchema = z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const updateSchema = z.object({
  slug: slugSchema.optional(),
  title: z.string().trim().min(2).max(160).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  summary: z.string().trim().min(2).max(600).optional(),
  problem: z.string().trim().min(2).max(3000).optional(),
  solution: z.string().trim().min(2).max(5000).optional(),
  results: z.array(z.string().trim().min(1).max(120)).max(8).optional(),
  technologies: z.array(z.string().trim().min(1).max(50)).max(16).optional(),
  filter: z.enum(["Web apps", "E-commerce", "Corporate"]).optional(),
  imageAlt: z.string().trim().min(2).max(180).optional(),
  imageId: z.string().min(1).max(64).nullable().optional(),
  fallbackImage: z.string().startsWith("/").max(255).optional(),
  published: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
}).refine((value) => Object.keys(value).length > 0);

export async function PUT(request: Request, { params }: RouteContext) {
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
    return NextResponse.json({ error: "Check the project fields and try again." }, { status: 400 });
  }
  try {
    const { id } = await params;
    const record = await prisma.project.update({ where: { id }, data: parsed.data });
    revalidatePath("/");
    revalidatePath(`/projects/${record.slug}`);
    return NextResponse.json({ record });
  } catch (error) {
    console.error("Unable to update project:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That project slug is already in use." }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "The project was not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Could not update the project." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was not accepted." }, { status: 403 });
  }
  try {
    const { id } = await params;
    const record = await prisma.project.delete({ where: { id }, select: { slug: true } });
    revalidatePath("/");
    revalidatePath(`/projects/${record.slug}`);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Unable to delete project:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "The project was not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Could not delete the project." }, { status: 500 });
  }
}
