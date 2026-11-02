import { NextResponse } from "next/server";
import { getAdminSession, isSameOriginRequest } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

function detectImageType(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const assets = await prisma.mediaAsset.findMany({
      select: { id: true, fileName: true, mimeType: true, size: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ assets });
  } catch (error) {
    console.error("Unable to load media library:", error);
    return NextResponse.json({ error: "Could not load the media library." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was not accepted." }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Choose an image and try again." }, { status: 400 });
  }
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Choose an image smaller than 6 MB." }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mimeType = detectImageType(bytes);
    if (!mimeType || file.type !== mimeType) {
      return NextResponse.json({ error: "Use a valid JPEG, PNG, or WebP image." }, { status: 400 });
    }
    const cleanName =
      file.name.replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) ||
      "portfolio-image";
    const asset = await prisma.mediaAsset.create({
      data: {
        fileName: cleanName,
        mimeType,
        size: bytes.byteLength,
        data: bytes,
      },
      select: { id: true, fileName: true, mimeType: true, size: true },
    });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    console.error("Unable to store uploaded media:", error);
    return NextResponse.json({ error: "Could not store this image." }, { status: 500 });
  }
}
