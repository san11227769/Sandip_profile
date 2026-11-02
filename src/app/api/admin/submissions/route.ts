import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const records = await prisma.contactSubmission.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ records });
  } catch (error) {
    console.error("Unable to load contact submissions:", error);
    return NextResponse.json({ error: "Could not load submissions." }, { status: 500 });
  }
}
