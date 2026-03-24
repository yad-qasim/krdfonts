import { scanCategories, getTotalFontCount } from "@/lib/fonts";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function Home() {
  const categories = scanCategories();
  const totalFonts = getTotalFontCount();

  const data = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    fontCount: c.fontCount,
  }));

  return <HomeClient categories={data} totalFonts={totalFonts} />;
}
