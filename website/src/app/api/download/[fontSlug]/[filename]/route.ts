import { NextRequest, NextResponse } from "next/server";
import { getFontFilePath } from "@/lib/fonts";
import fs from "fs";

export const dynamic = "force-dynamic";

const MIME_MAP: Record<string, string> = {
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".woff2": "font/woff2",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ fontSlug: string; filename: string }> }
) {
  const { fontSlug, filename } = await params;
  const decodedFilename = decodeURIComponent(filename);
  const filePath = getFontFilePath(fontSlug, decodedFilename);

  if (!filePath || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Font file not found" }, { status: 404 });
  }

  const ext = decodedFilename.substring(decodedFilename.lastIndexOf(".")).toLowerCase();
  const contentType = MIME_MAP[ext] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${decodedFilename}"`,
      "Cache-Control": "public, max-age=31536000",
    },
  });
}
