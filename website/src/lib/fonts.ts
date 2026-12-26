import fontsData from "./fonts-data.json";

// --- Types ---

export interface IndividualFont {
  slug: string;
  name: string;
  filename: string;
  format: "truetype" | "opentype" | "woff2";
  extension: ".ttf" | ".otf" | ".woff2";
  weight: string;
  style: "normal" | "italic" | "oblique";
  size: number;
  sha256: string;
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

export function scanCategories(): FontCategory[] {
  return categories;
}

export function findCategory(slug: string): FontCategory | undefined {
  return categories.find((category) => category.slug === slug);
}

export function findFont(
  categorySlug: string,
  fontSlug: string
): { category: FontCategory; font: IndividualFont } | undefined {
  const category = findCategory(categorySlug);
  if (!category) return undefined;
  const font = category.fonts.find((candidate) => candidate.slug === fontSlug);
  if (!font) return undefined;
  return { category, font };
}

export function getTotalFontCount(): number {
  return fontsData.totalFonts;
}

export function getFontStaticPath(category: FontCategory, filename: string): string {
  return `/fonts/${encodeURIComponent(category.dirName)}/${encodeURIComponent(filename)}`;
}

function escapeCssString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/[\r\n\f]/g, " ");
}

export function generateFontFaceCss(categorySlug: string, fontSlug?: string): string {
  const category = findCategory(categorySlug);
  if (!category) return "";

  const fonts = fontSlug ? category.fonts.filter((font) => font.slug === fontSlug) : category.fonts;
  let css = "";
  for (const font of fonts) {
    css += `@font-face {
  font-family: '${escapeCssString(font.slug)}';
  src: url('${getFontStaticPath(category, font.filename)}') format('${font.format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}\n\n`;
  }
  return css;
}
