import { NextRequest, NextResponse } from "next/server";
import { findCategory, getFontFilePath } from "@/lib/fonts";
import fs from "fs";

export const dynamic = "force-dynamic";

const MIME_MAP: Record<string, string> = {
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".woff2": "font/woff2",
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fontSlug: string }> }
) {
  const { fontSlug } = await params;
  const category = findCategory(fontSlug);

  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const fontFilename = request.nextUrl.searchParams.get("font");
  const targetFont = fontFilename
    ? category.fonts.find((f) => f.filename === fontFilename)
    : category.fonts[0];

  if (!targetFont) {
    return NextResponse.json({ error: "Font not found in category" }, { status: 404 });
  }

  const filePath = getFontFilePath(fontSlug, targetFont.filename);

  if (!filePath || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Font file not found" }, { status: 404 });
  }

  const ext = targetFont.extension.toLowerCase();
  const contentType = MIME_MAP[ext] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${targetFont.filename}"`,
      "Cache-Control": "public, max-age=31536000",
    },
  });
}
