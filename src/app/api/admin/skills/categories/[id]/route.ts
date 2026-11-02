import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  title: z.string().trim().min(2).max(80).optional(),
  icon: z.enum(["Activity", "Blocks", "Code2", "Database", "Globe2", "LayoutTemplate", "ShoppingBag", "Workflow"]).optional(),
  visible: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
}).refine((value) => Object.keys(value).length > 0);

export async function PATCH(request: Request, { params }: RouteContext) {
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
    return NextResponse.json({ error: "Check the category details and try again." }, { status: 400 });
  }
  try {
    const { id } = await params;
    const category = await prisma.skillCategory.update({ where: { id }, data: parsed.data });
    revalidatePath("/");
    return NextResponse.json({ category });
  } catch (error) {
    console.error("Unable to update skill category:", error);
    return NextResponse.json({ error: "Could not update the category." }, { status: 500 });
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
    await prisma.skillCategory.delete({ where: { id } });
    revalidatePath("/");
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Unable to delete skill category:", error);
    return NextResponse.json({ error: "Could not delete the category." }, { status: 500 });
  }
}
