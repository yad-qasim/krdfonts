import { NextRequest, NextResponse } from "next/server";
import { findCategory } from "@/lib/fonts";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ fontSlug: string; filename: string }> }
) {
  const { fontSlug, filename } = await params;
  const decodedFilename = decodeURIComponent(filename);

  const category = findCategory(fontSlug);
  const targetFont = category?.fonts.find((font) => font.filename === decodedFilename);

  if (!category || !targetFont) {
    return NextResponse.json({ error: "Font file not found" }, { status: 404 });
  }

  // Redirect to static font file
  const staticUrl = `/fonts/${category.dirName}/${targetFont.filename}`;
  
  return NextResponse.redirect(new URL(staticUrl, _request.url), {
    status: 302,
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
