import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
      select: { data: true, mimeType: true, fileName: true },
    });
    if (!asset) return NextResponse.json({ error: "Image not found." }, { status: 404 });

    return new NextResponse(Buffer.from(asset.data), {
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(asset.data.byteLength),
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(asset.fileName)}`,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Cross-Origin-Resource-Policy": "same-site",
      },
    });
  } catch (error) {
    console.error("Unable to retrieve portfolio image:", error);
    return NextResponse.json({ error: "Could not retrieve this image." }, { status: 500 });
  }
}
