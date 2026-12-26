import { NextRequest, NextResponse } from "next/server";
import { findCategory, getFontStaticPath } from "@/lib/fonts";

export const dynamic = "force-dynamic";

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
    ? category.fonts.find((font) => font.filename === fontFilename)
    : category.fonts[0];

  if (!targetFont) {
    return NextResponse.json({ error: "Font not found in category" }, { status: 404 });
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
