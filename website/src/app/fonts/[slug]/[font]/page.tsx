import { scanCategories, findFont, generateFontFaceCss } from "@/lib/fonts";
import { notFound } from "next/navigation";
import FontDetailClient from "@/components/FontDetailClient";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const categories = scanCategories();
  const params: { slug: string; font: string }[] = [];
  for (const cat of categories) {
    for (const f of cat.fonts) {
      params.push({ slug: cat.slug, font: f.slug });
    }
  }
  return params;
}

export default async function FontDetailPage({
  params,
}: {
  params: Promise<{ slug: string; font: string }>;
}) {
  const { slug, font: fontSlug } = await params;
  const result = findFont(slug, fontSlug);

  if (!result) {
    notFound();
  }

  const fontCss = generateFontFaceCss(slug, fontSlug);
  const preloadType =
    result.font.extension === ".ttf"
      ? "font/ttf"
      : result.font.extension === ".otf"
        ? "font/otf"
        : "font/woff2";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: fontCss }} />
      <link
        rel="preload"
        href={`/fonts/${result.category.dirName}/${result.font.filename}`}
        as="font"
        type={preloadType}
        crossOrigin="anonymous"
      />
      <FontDetailClient
        categorySlug={result.category.slug}
        categoryName={result.category.name}
        font={{
          slug: result.font.slug,
          name: result.font.name,
          filename: result.font.filename,
          format: result.font.format,
          extension: result.font.extension,
          weight: result.font.weight,
          style: result.font.style,
        }}
        languages={result.category.languages}
      />
    </>
  );
}
