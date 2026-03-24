const fs = require("fs");
const path = require("path");

const SOURCE = path.join(__dirname, "..", "..", "fonts");
const OUTPUT = path.join(__dirname, "..", "src", "lib", "fonts-data.json");

// Copy functions from fonts.ts
function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fontSlugFromFilename(filename) {
  const name = filename.replace(/\.[^.]+$/, "");
  return slugify(name);
}

function prettifyFontName(filename) {
  const name = filename.replace(/\.[^.]+$/, "");
  return name
    .replace(/[_-]/g, " ")
    .replace(/(\d+)\s+/g, "$1 ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function prettifyCategoryName(dirName) {
  return dirName
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function guessWeight(filename) {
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

function guessStyle(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes("italic") || lower.includes("oblique")) return "italic";
  return "normal";
}

function scanCategories() {
  if (!fs.existsSync(SOURCE)) return [];

  const dirs = fs.readdirSync(SOURCE, { withFileTypes: true });
  const categories = [];

  for (const dir of dirs) {
    if (!dir.isDirectory()) continue;

    const dirPath = path.join(SOURCE, dir.name);
    const entries = fs.readdirSync(dirPath);

    const fonts = [];

    for (const entry of entries) {
      const ext = path.extname(entry).toLowerCase();
      if (![".ttf", ".otf", ".woff2"].includes(ext)) continue;

      const formatMap = { ".ttf": "truetype", ".otf": "opentype", ".woff2": "woff2" };
      const format = formatMap[ext];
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
    const slugCount = {};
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

console.log("Generating fonts data...");
const categories = scanCategories();
const data = {
  categories,
  totalFonts: categories.reduce((sum, c) => sum + c.fontCount, 0),
  generatedAt: new Date().toISOString(),
};

fs.writeFileSync(OUTPUT, JSON.stringify(data, null, 2));
console.log(`Generated fonts data with ${categories.length} categories and ${data.totalFonts} fonts`);
console.log(`Saved to: ${OUTPUT}`);
