import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const submissionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  service: z.string().trim().min(1).max(120),
  budget: z.string().trim().max(120).transform((value) => value || null),
  overview: z.string().trim().min(1).max(5000),
});

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was not accepted." }, { status: 403 });
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form details and try again." },
      { status: 400 },
    );
  }

  try {
    await prisma.contactSubmission.create({ data: parsed.data });
    return NextResponse.json({ message: "Form submitted successfully." }, { status: 201 });
  } catch (error) {
    console.error("Unable to save contact submission:", error);
    return NextResponse.json(
      { error: "We could not submit your form. Please try again." },
      { status: 500 },
    );
  }
}
