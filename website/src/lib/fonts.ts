import fontsData from "./fonts-data.json";

// --- Types ---

export interface IndividualFont {
  slug: string;
  name: string;
  filename: string;
  format: "truetype" | "opentype" | "woff2";
  extension: string;
  weight: string;
  style: string;
}

export interface FontCategory {
  slug: string;
  name: string;
  dirName: string;
  languages: string[];
  fonts: IndividualFont[];
  fontCount: number;
}

// --- Data Access ---

const categories: FontCategory[] = fontsData.categories as FontCategory[];

export function getFontsDir(): string {
  // This is now just for reference - fonts are served from public/fonts
  return "public/fonts";
}

export function scanCategories(): FontCategory[] {
  return categories;
}

export function findCategory(slug: string): FontCategory | undefined {
  return categories.find((c) => c.slug === slug);
}

export function findFont(
  categorySlug: string,
  fontSlug: string
): { category: FontCategory; font: IndividualFont } | undefined {
  const category = findCategory(categorySlug);
  if (!category) return undefined;
  const font = category.fonts.find((f) => f.slug === fontSlug);
  if (!font) return undefined;
  return { category, font };
}

export function getFontFilePath(
  categorySlug: string,
  filename: string
): string | null {
  // Return the static path since fonts are copied to public/fonts
  const category = findCategory(categorySlug);
  if (!category) return null;
  return `/fonts/${category.dirName}/${filename}`;
}

export function getOriginalDirName(slug: string): string | null {
  const category = findCategory(slug);
  return category ? category.dirName : null;
}

export function getTotalFontCount(): number {
  return fontsData.totalFonts;
}

export function generateFontFaceCss(categorySlug: string, fontSlug?: string): string {
  const category = findCategory(categorySlug);
  if (!category) return "";

  const fonts = fontSlug ? category.fonts.filter((font) => font.slug === fontSlug) : category.fonts;
  let css = "";
  for (const font of fonts) {
    css += `@font-face {
  font-family: '${font.slug}';
  src: url('/fonts/${category.dirName}/${font.filename}') format('${font.format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}\n`;
  }
  return css;
}

export function getFontStack(fontSlug: string): string {
  return `'${fontSlug}', 'Inter', 'Segoe UI', 'Noto Sans Arabic', 'Arial Unicode MS', system-ui, sans-serif`;
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
