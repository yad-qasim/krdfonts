import { NextRequest, NextResponse } from "next/server";
import { findCategory } from "@/lib/fonts";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ fontSlug: string }> }
) {
  const { fontSlug } = await params;
  const category = findCategory(fontSlug);

  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  let css = "";
  for (const font of category.fonts) {
    css += `@font-face {
  font-family: '${font.slug}';
  src: url('/api/font-file/${fontSlug}/${encodeURIComponent(font.filename)}') format('${font.format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}\n\n`;
  }

  return new NextResponse(css, {
    headers: {
      "Content-Type": "text/css",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
