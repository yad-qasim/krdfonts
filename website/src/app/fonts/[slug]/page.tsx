import { scanCategories, findCategory, generateFontFaceCss } from "@/lib/fonts";
import { notFound } from "next/navigation";
import CategoryPageClient from "@/components/CategoryPageClient";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const categories = scanCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = findCategory(slug);

  if (!category) {
    notFound();
  }

  const fontCss = generateFontFaceCss(slug);

  const serialized = {
    slug: category.slug,
    name: category.name,
    dirName: category.dirName,
    languages: category.languages,
    fonts: category.fonts.map((f) => ({
      slug: f.slug,
      name: f.name,
      filename: f.filename,
      format: f.format,
      extension: f.extension,
      weight: f.weight,
      style: f.style,
    })),
    fontCount: category.fontCount,
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: fontCss }} />
      <CategoryPageClient category={serialized} />
    </>
  );
}
