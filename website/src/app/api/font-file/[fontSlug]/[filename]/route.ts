import { NextRequest, NextResponse } from "next/server";
import { getOriginalDirName } from "@/lib/fonts";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ fontSlug: string; filename: string }> }
) {
  const { fontSlug, filename } = await params;
  const decodedFilename = decodeURIComponent(filename);

  // Get the original directory name (slugified -> actual)
  const dirName = getOriginalDirName(fontSlug);
  if (!dirName) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  // Redirect to static font file
  const staticUrl = `/fonts/${dirName}/${decodedFilename}`;
  
  return NextResponse.redirect(new URL(staticUrl, _request.url), {
    status: 302,
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
