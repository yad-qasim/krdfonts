import { NextResponse } from "next/server";
import { scanCategories } from "@/lib/fonts";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = scanCategories();

  const registry = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    languages: c.languages,
    fontCount: c.fontCount,
    fonts: c.fonts.map((font) => ({
      slug: font.slug,
      name: font.name,
      filename: font.filename,
      format: font.extension.replace(".", ""),
      weight: font.weight,
      style: font.style,
    })),
  }));

  return NextResponse.json(registry);
}
