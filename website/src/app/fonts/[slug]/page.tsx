import type { Metadata } from "next";
import { scanCategories, findCategory } from "@/lib/fonts";
import { notFound } from "next/navigation";
import CategoryPageClient from "@/components/CategoryPageClient";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const categories = scanCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = findCategory(slug);
  if (!category) {
    return { title: "Collection not found — krdfont" };
  }

  return {
    title: `${category.name} — krdfont`,
    description: `Browse and download ${category.fontCount} Kurdish Unicode fonts from ${category.name}.`,
    openGraph: {
      title: `${category.name} — krdfont`,
      description: `Browse and download ${category.fontCount} Kurdish Unicode fonts from ${category.name}.`,
    },
  };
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

  const serialized = {
    slug: category.slug,
    name: category.name,
    languages: category.languages,
    fonts: category.fonts.map((f) => ({
      slug: f.slug,
      name: f.name,
      filename: f.filename,
      extension: f.extension,
      weight: f.weight,
      style: f.style,
    })),
    fontCount: category.fontCount,
  };

  return (
    <>
      <link rel="stylesheet" href={`/font-css/${slug}.css`} precedence="font-css" />
      <CategoryPageClient category={serialized} />
    </>
  );
}
