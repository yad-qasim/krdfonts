import type { Metadata } from "next";
import { scanCategories, findFont, getFontStaticPath } from "@/lib/fonts";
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; font: string }>;
}): Promise<Metadata> {
  const { slug, font: fontSlug } = await params;
  const result = findFont(slug, fontSlug);
  if (!result) {
    return { title: "Font not found — krdfont" };
  }

  return {
    title: `${result.font.name} — krdfont`,
    description: `Preview and download ${result.font.name}, a Kurdish Unicode font from ${result.category.name}.`,
    openGraph: {
      title: `${result.font.name} — krdfont`,
      description: `Preview and download ${result.font.name} from ${result.category.name}.`,
    },
  };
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

  const preloadType =
    result.font.extension === ".ttf"
      ? "font/ttf"
      : result.font.extension === ".otf"
        ? "font/otf"
        : "font/woff2";

  return (
    <>
      <link rel="stylesheet" href={`/font-css/${slug}.css`} precedence="font-css" />
      <link
        rel="preload"
        href={getFontStaticPath(result.category, result.font.filename)}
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
        fontPath={getFontStaticPath(result.category, result.font.filename)}
        languages={result.category.languages}
      />
    </>
  );
}
