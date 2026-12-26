import { NextRequest, NextResponse } from "next/server";
import { findCategory, getFontStaticPath } from "@/lib/fonts";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ fontSlug: string; filename: string }> }
) {
  const { fontSlug, filename } = await params;
  const category = findCategory(fontSlug);
  const targetFont = category?.fonts.find((font) => font.filename === filename);

  if (!category || !targetFont) {
    return NextResponse.json({ error: "Font file not found" }, { status: 404 });
  }

  return new NextResponse(null, {
    status: 302,
    headers: {
      Location: getFontStaticPath(category, targetFont.filename),
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
