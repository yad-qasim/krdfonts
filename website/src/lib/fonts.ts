import fs from "fs";
import path from "path";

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

// --- Constants ---

const FONTS_DIR = path.join(process.cwd(), "..", "fonts");

const FORMAT_MAP: Record<string, "truetype" | "opentype" | "woff2"> = {
  ".ttf": "truetype",
  ".otf": "opentype",
  ".woff2": "woff2",
};

const FONT_EXTENSIONS = [".ttf", ".otf", ".woff2"];

// --- Helpers ---

function guessWeight(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes("thin") || lower.includes("hairline")) return "100";
  if (lower.includes("extralight") || lower.includes("ultralight")) return "200";
  if (lower.includes("light") && !lower.includes("highlight")) return "300";
  if (lower.includes("medium")) return "500";
  if (lower.includes("semibold") || lower.includes("demibold")) return "600";
  if (lower.includes("extrabold") || lower.includes("ultrabold")) return "800";
  if (lower.includes("black") || lower.includes("heavy")) return "900";
  if (lower.includes("bold")) return "700";
  return "400";
}

function guessStyle(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes("italic") || lower.includes("oblique")) return "italic";
  return "normal";
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fontSlugFromFilename(filename: string): string {
  const name = filename.replace(/\.[^.]+$/, "");
  return slugify(name);
}

function prettifyFontName(filename: string): string {
  const name = filename.replace(/\.[^.]+$/, "");
  return name
    .replace(/[_-]/g, " ")
    .replace(/(\d+)\s+/g, "$1 ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function prettifyCategoryName(dirName: string): string {
  return dirName
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// --- Core scanning ---

export function getFontsDir(): string {
  return FONTS_DIR;
}

export function scanCategories(): FontCategory[] {
  if (!fs.existsSync(FONTS_DIR)) return [];

  const dirs = fs.readdirSync(FONTS_DIR, { withFileTypes: true });
  const categories: FontCategory[] = [];

  for (const dir of dirs) {
    if (!dir.isDirectory()) continue;

    const dirPath = path.join(FONTS_DIR, dir.name);
    const entries = fs.readdirSync(dirPath);

    const fonts: IndividualFont[] = [];

    for (const entry of entries) {
      const ext = path.extname(entry).toLowerCase();
      if (!FONT_EXTENSIONS.includes(ext)) continue;

      const format = FORMAT_MAP[ext];
      if (!format) continue;

      fonts.push({
        slug: fontSlugFromFilename(entry),
        name: prettifyFontName(entry),
        filename: entry,
        format,
        extension: ext,
        weight: guessWeight(entry),
        style: guessStyle(entry),
      });
    }

    if (fonts.length === 0) continue;

    // Deduplicate slugs within this category
    const slugCount: Record<string, number> = {};
    for (const font of fonts) {
      if (slugCount[font.slug] !== undefined) {
        slugCount[font.slug]++;
        font.slug = `${font.slug}-${slugCount[font.slug]}`;
      } else {
        slugCount[font.slug] = 0;
      }
    }

    fonts.sort((a, b) => a.name.localeCompare(b.name));

    categories.push({
      slug: slugify(dir.name),
      name: prettifyCategoryName(dir.name),
      dirName: dir.name,
      languages: ["Kurdish (Sorani)", "Kurdish (Kurmanji)", "Arabic", "Persian"],
      fonts,
      fontCount: fonts.length,
    });
  }

  return categories.sort((a, b) => a.name.localeCompare(b.name));
}

export function findCategory(slug: string): FontCategory | undefined {
  return scanCategories().find((c) => c.slug === slug);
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
  if (!fs.existsSync(FONTS_DIR)) return null;
  const dirs = fs.readdirSync(FONTS_DIR, { withFileTypes: true });
  for (const dir of dirs) {
    if (dir.isDirectory() && slugify(dir.name) === categorySlug) {
      const filePath = path.join(FONTS_DIR, dir.name, filename);
      if (fs.existsSync(filePath)) return filePath;
    }
  }
  return null;
}

export function getOriginalDirName(slug: string): string | null {
  if (!fs.existsSync(FONTS_DIR)) return null;
  const dirs = fs.readdirSync(FONTS_DIR, { withFileTypes: true });
  for (const dir of dirs) {
    if (dir.isDirectory() && slugify(dir.name) === slug) {
      return dir.name;
    }
  }
  return null;
}

export function getTotalFontCount(): number {
  return scanCategories().reduce((sum, c) => sum + c.fontCount, 0);
}

export function generateFontFaceCss(categorySlug: string): string {
  const category = findCategory(categorySlug);
  if (!category) return "";

  let css = "";
  for (const font of category.fonts) {
    css += `@font-face {
  font-family: '${font.slug}';
  src: url('/api/font-file/${categorySlug}/${encodeURIComponent(font.filename)}') format('${font.format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}\n`;
  }
  return css;
}
