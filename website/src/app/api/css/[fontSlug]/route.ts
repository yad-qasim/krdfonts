import { NextRequest, NextResponse } from "next/server";
import { findCategory, generateFontFaceCss, scanCategories } from "@/lib/fonts";

export const dynamic = "force-static";

export function generateStaticParams() {
  return scanCategories().map((category) => ({ fontSlug: category.slug }));
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ fontSlug: string }> }
) {
  const { fontSlug } = await params;
  const category = findCategory(fontSlug);

  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  return new NextResponse(generateFontFaceCss(fontSlug), {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
