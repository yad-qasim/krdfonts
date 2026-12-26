const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const SOURCE = path.join(__dirname, "..", "..", "fonts");
const OUTPUT = path.join(__dirname, "..", "src", "lib", "fonts-data.json");
const CSS_OUTPUT_DIR = path.join(__dirname, "..", "public", "font-css");
const SAFE_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const SAFE_FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:ttf|otf|woff2)$/i;
const FONT_EXTENSIONS = new Set([".ttf", ".otf", ".woff2"]);

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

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

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function assertValidSignature(extension, data, filePath) {
  const magic = data.subarray(0, 4).toString("hex");
  const valid =
    extension === ".ttf"
      ? magic === "00010000"
      : extension === ".otf"
        ? magic === "00010000" || magic === "4f54544f"
        : magic === "774f4632";

  if (!valid) {
    throw new Error(`Invalid font file signature: ${filePath}`);
  }
}

function escapeCssString(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/[\r\n\f]/g, " ");
}

function generateCategoryCss(category) {
  let css = "";
  for (const font of category.fonts) {
    const fontUrl = `/fonts/${encodeURIComponent(category.dirName)}/${encodeURIComponent(font.filename)}`;
    css += `@font-face {
  font-family: '${escapeCssString(font.slug)}';
  src: url('${fontUrl}') format('${font.format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}

`;
  }
  return css;
}

function writeFileAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = path.join(
    path.dirname(filePath),
    `.${path.basename(filePath)}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );
  fs.writeFileSync(tempPath, data, { flag: "wx" });
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    throw err;
  }
}

function scanCategories() {
  if (!fs.existsSync(SOURCE)) {
    throw new Error(`Source fonts directory not found: ${SOURCE}`);
  }

  const dirs = fs
    .readdirSync(SOURCE, { withFileTypes: true })
    .sort((a, b) => compareStrings(a.name, b.name));
  const categories = [];
  const categorySlugs = new Set();

  for (const dir of dirs) {
    if (!dir.isDirectory()) {
      throw new Error(`Unexpected non-directory entry in fonts source: ${dir.name}`);
    }
    if (!SAFE_SLUG_PATTERN.test(dir.name)) {
      throw new Error(`Unsafe font collection directory name: ${dir.name}`);
    }

    const categorySlug = slugify(dir.name);
    if (!SAFE_SLUG_PATTERN.test(categorySlug) || categorySlugs.has(categorySlug)) {
      throw new Error(`Invalid or duplicate collection slug: ${categorySlug}`);
    }
    categorySlugs.add(categorySlug);

    const dirPath = path.join(SOURCE, dir.name);
    const entries = fs
      .readdirSync(dirPath, { withFileTypes: true })
      .sort((a, b) => compareStrings(a.name, b.name));
    const fonts = [];
    const filenames = new Set();

    for (const entry of entries) {
      if (!entry.isFile()) {
        throw new Error(`Unexpected non-file or linked font entry: ${dir.name}/${entry.name}`);
      }

      const ext = path.extname(entry.name).toLowerCase();
      if (!FONT_EXTENSIONS.has(ext)) {
        throw new Error(`Unsupported file in font collection: ${dir.name}/${entry.name}`);
      }
      if (!SAFE_FILENAME_PATTERN.test(entry.name) || entry.name.length > 255) {
        throw new Error(`Unsafe font filename: ${dir.name}/${entry.name}`);
      }

      const filenameKey = entry.name.toLowerCase();
      if (filenames.has(filenameKey)) {
        throw new Error(`Duplicate font filename differing only by case: ${dir.name}/${entry.name}`);
      }
      filenames.add(filenameKey);

      const filePath = path.join(dirPath, entry.name);
      const data = fs.readFileSync(filePath);
      if (data.length === 0) {
        throw new Error(`Empty font file: ${dir.name}/${entry.name}`);
      }
      assertValidSignature(ext, data, `${dir.name}/${entry.name}`);

      const formatMap = { ".ttf": "truetype", ".otf": "opentype", ".woff2": "woff2" };
      const slug = fontSlugFromFilename(entry.name);
      if (!SAFE_SLUG_PATTERN.test(slug)) {
        throw new Error(`Invalid font slug generated for: ${dir.name}/${entry.name}`);
      }

      fonts.push({
        slug,
        name: prettifyFontName(entry.name),
        filename: entry.name,
        format: formatMap[ext],
        extension: ext,
        weight: guessWeight(entry.name),
        style: guessStyle(entry.name),
        size: data.length,
        sha256: sha256(data),
      });
    }

    if (fonts.length === 0) {
      throw new Error(`Font collection contains no supported fonts: ${dir.name}`);
    }

    const slugCounts = new Map();
    const usedSlugs = new Set();
    for (const font of fonts) {
      const baseSlug = font.slug;
      if (!usedSlugs.has(baseSlug)) {
        slugCounts.set(baseSlug, 0);
        usedSlugs.add(baseSlug);
        continue;
      }

      let suffix = (slugCounts.get(baseSlug) || 0) + 1;
      let deduplicatedSlug = `${baseSlug}-${suffix}`;
      while (usedSlugs.has(deduplicatedSlug)) {
        suffix++;
        deduplicatedSlug = `${baseSlug}-${suffix}`;
      }
      slugCounts.set(baseSlug, suffix);
      font.slug = deduplicatedSlug;
      usedSlugs.add(font.slug);
    }

    fonts.sort((a, b) => compareStrings(a.name, b.name));

    categories.push({
      slug: categorySlug,
      name: prettifyCategoryName(dir.name),
      dirName: dir.name,
      languages: ["Kurdish (Sorani)", "Kurdish (Kurmanji)", "Arabic", "Persian"],
      fonts,
      fontCount: fonts.length,
    });
  }

  return categories.sort((a, b) => compareStrings(a.name, b.name));
}

console.log("Generating fonts data...");
const categories = scanCategories();
const data = {
  schemaVersion: 2,
  categories,
  totalFonts: categories.reduce((sum, category) => sum + category.fontCount, 0),
};

writeFileAtomic(OUTPUT, `${JSON.stringify(data, null, 2)}\n`);

fs.mkdirSync(CSS_OUTPUT_DIR, { recursive: true });
const expectedCssFiles = new Set(categories.map((category) => `${category.slug}.css`));
for (const entry of fs.readdirSync(CSS_OUTPUT_DIR, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith(".css") && !expectedCssFiles.has(entry.name)) {
    fs.unlinkSync(path.join(CSS_OUTPUT_DIR, entry.name));
  }
}
for (const category of categories) {
  writeFileAtomic(path.join(CSS_OUTPUT_DIR, `${category.slug}.css`), generateCategoryCss(category));
}

console.log(`Generated fonts data with ${categories.length} categories and ${data.totalFonts} fonts`);
console.log(`Saved to: ${OUTPUT}`);
console.log(`Generated ${categories.length} collection CSS files in: ${CSS_OUTPUT_DIR}`);
