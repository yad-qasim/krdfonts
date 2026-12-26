import { NextResponse } from "next/server";
import { scanCategories } from "@/lib/fonts";

export const dynamic = "force-static";

export async function GET() {
  const categories = scanCategories();

  const registry = categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    languages: category.languages,
    fontCount: category.fontCount,
    fonts: category.fonts.map((font) => ({
      slug: font.slug,
      name: font.name,
      filename: font.filename,
      format: font.extension.replace(".", ""),
      weight: font.weight,
      style: font.style,
      size: font.size,
      sha256: font.sha256,
    })),
  }));

  return NextResponse.json(registry, {
    headers: {
      "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600",
    },
  });
}
