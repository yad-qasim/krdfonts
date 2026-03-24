import { NextRequest, NextResponse } from "next/server";
import { findCategory, getOriginalDirName } from "@/lib/fonts";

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
    ? category.fonts.find((f) => f.filename === fontFilename)
    : category.fonts[0];

  if (!targetFont) {
    return NextResponse.json({ error: "Font not found in category" }, { status: 404 });
  }

  // Get the original directory name (slugified -> actual)
  const dirName = getOriginalDirName(fontSlug);
  if (!dirName) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  // Redirect to static font file with download disposition
  const staticUrl = `/fonts/${dirName}/${targetFont.filename}`;
  
  return NextResponse.redirect(new URL(staticUrl, request.url), {
    status: 302,
    headers: {
      "Cache-Control": "public, max-age=31536000",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
