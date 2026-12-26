const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");

const DEFAULT_REGISTRY_URL =
  process.env.KRDFONTS_REGISTRY || "https://krdfonts.yadqasim.dev/api/fonts.json";

// Detect project type and determine fonts directory
function detectFontsDir() {
  const cwd = process.cwd();

  // Check for Next.js (public/fonts)
  if (
    fs.existsSync(path.join(cwd, "next.config.js")) ||
    fs.existsSync(path.join(cwd, "next.config.ts")) ||
    fs.existsSync(path.join(cwd, "next.config.mjs"))
  ) {
    return path.join(cwd, "public", "fonts");
  }

  // Check for Vite (public/fonts)
  if (fs.existsSync(path.join(cwd, "vite.config.js")) || fs.existsSync(path.join(cwd, "vite.config.ts"))) {
    return path.join(cwd, "public", "fonts");
  }

  // Check for Create React App (public/fonts)
  if (fs.existsSync(path.join(cwd, "public", "index.html"))) {
    const pkg = readPackageJson(cwd);
    if (pkg && pkg.dependencies && pkg.dependencies["react-scripts"]) {
      return path.join(cwd, "public", "fonts");
    }
  }

  // Check for src directory (generic project)
  if (fs.existsSync(path.join(cwd, "src"))) {
    return path.join(cwd, "public", "fonts");
  }

  // Default: ./fonts
  return path.join(cwd, "fonts");
}

function readPackageJson(dir) {
  const pkgPath = path.join(dir, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      return JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
    } catch {
      return null;
    }
  }
  return null;
}

function fetch(url, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch {
      reject(new Error(`Invalid URL: ${url}`));
      return;
    }

    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      reject(new Error(`Unsupported URL protocol: ${parsedUrl.protocol}`));
      return;
    }

    const client = parsedUrl.protocol === "https:" ? https : http;
    const request = client.get(parsedUrl, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        if (redirectCount >= 5) {
          reject(new Error(`Too many redirects for ${url}`));
          return;
        }
        let redirectUrl;
        try {
          redirectUrl = new URL(res.headers.location, parsedUrl).toString();
        } catch {
          reject(new Error(`Invalid redirect location for ${url}`));
          return;
        }
        fetch(redirectUrl, redirectCount + 1).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        return;
      }
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve(Buffer.concat(chunks)));
      res.on("error", reject);
    });

    request.setTimeout(30000, () => {
      request.destroy(new Error(`Request timed out for ${url}`));
    });
    request.on("error", reject);
  });
}

async function fetchRegistry() {
  try {
    const data = await fetch(DEFAULT_REGISTRY_URL);
    return JSON.parse(data.toString("utf-8"));
  } catch (err) {
    console.error(`Failed to fetch font registry: ${err.message}`);
    console.error(`Registry URL: ${DEFAULT_REGISTRY_URL}`);
    console.error("Make sure the krdfonts website is running or set KRDFONTS_REGISTRY env variable.");
    process.exit(1);
  }
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function isSafeFilename(filename) {
  return (
    typeof filename === "string" &&
    filename.length > 0 &&
    filename !== "." &&
    filename !== ".." &&
    !/[\\/]/.test(filename) &&
    !filename.includes("\0")
  );
}

function generateStyleCss(fonts, categorySlug) {
  let css = "";
  for (const font of fonts) {
    const format =
      font.format === "ttf"
        ? "truetype"
        : font.format === "otf"
        ? "opentype"
        : font.format;
    css += `@font-face {
  font-family: '${font.slug}';
  src: url('./${font.filename}') format('${format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}

`;
  }
  return css;
}

async function install(fontNames) {
  const registry = await fetchRegistry();
  const fontsDir = detectFontsDir();
  const baseUrl = DEFAULT_REGISTRY_URL.replace("/api/fonts.json", "");
  let hasFailure = false;

  console.log(`\n  Fonts directory: ${fontsDir}\n`);

  for (const name of fontNames) {
    // Check if font-specific: "category/fontslug"
    const parts = name.split("/");
    if (parts.length > 2 || parts.some((part) => part.length === 0)) {
      console.error(`  ✗ Invalid font target "${name}". Use <category> or <category>/<font>.\n`);
      hasFailure = true;
      continue;
    }
    const categoryName = parts[0];
    const specificFontSlug = parts.length === 2 ? parts[1] : null;

    // Match against category slugs
    const category = registry.find(
      (c) => c.slug === categoryName || c.slug === categoryName.toLowerCase()
    );

    if (!category) {
      console.error(`  ✗ Collection "${categoryName}" not found in registry.`);
      console.error(`    Run "npx @yadqasim/krdfonts list" to see available collections.\n`);
      hasFailure = true;
      continue;
    }

    if (!/^[a-z0-9][a-z0-9-]*$/.test(category.slug)) {
      console.error(`  ✗ Registry returned an invalid collection slug "${category.slug}".\n`);
      hasFailure = true;
      continue;
    }

    // Determine which fonts to install
    let fontsToInstall = category.fonts;
    if (specificFontSlug) {
      const matched = category.fonts.find(
        (f) => f.slug === specificFontSlug || f.slug === specificFontSlug.toLowerCase()
      );
      if (!matched) {
        console.error(`  ✗ Font "${specificFontSlug}" not found in ${category.name}.`);
        console.error(`    Available fonts in ${category.slug}:`);
        for (const f of category.fonts) {
          console.error(`      - ${f.slug}`);
        }
        console.error("");
        hasFailure = true;
        continue;
      }
      fontsToInstall = [matched];
    }

    const fontDir = path.join(fontsDir, category.slug);
    ensureDir(fontDir);

    if (specificFontSlug) {
      console.log(`  Installing ${fontsToInstall[0].name} from ${category.name}...`);
    } else {
      console.log(`  Installing ${category.name} (${category.slug}) — ${category.fonts.length} fonts...`);
    }

    // Download font files
    const downloadedFonts = [];
    for (const font of fontsToInstall) {
      if (!isSafeFilename(font.filename)) {
        console.error(`    ✗ Registry returned an unsafe filename: ${font.filename}`);
        continue;
      }
      const fileUrl = `${baseUrl}/api/font-file/${category.slug}/${encodeURIComponent(font.filename)}`;
      try {
        const data = await fetch(fileUrl);
        const filePath = path.join(fontDir, font.filename);
        fs.writeFileSync(filePath, data);
        downloadedFonts.push(font);
        console.log(`    ✓ ${font.filename}`);
      } catch (err) {
        console.error(`    ✗ Failed to download ${font.filename}: ${err.message}`);
      }
    }

    const failedDownloads = fontsToInstall.length - downloadedFonts.length;
    if (failedDownloads > 0) {
      hasFailure = true;
    }

    if (downloadedFonts.length === 0) {
      console.error(`  ✗ No fonts from ${category.name} were installed.\n`);
      continue;
    }

    // Generate style.css for the installed fonts
    const css = generateStyleCss(downloadedFonts, category.slug);
    const stylePath = path.join(fontDir, "style.css");

    // If installing a single font and style.css already exists, append
    if (specificFontSlug && fs.existsSync(stylePath)) {
      const existing = fs.readFileSync(stylePath, "utf-8");
      if (!existing.includes(downloadedFonts[0].filename)) {
        fs.appendFileSync(stylePath, css);
      } else {
        // Already has this font's CSS
      }
    } else {
      fs.writeFileSync(stylePath, css);
    }

    console.log(`    ✓ style.css`);
    console.log(`  ✓ ${specificFontSlug ? downloadedFonts[0].name : category.name} installed.\n`);
  }

  if (hasFailure) {
    console.error("  Completed with errors.\n");
    process.exitCode = 1;
  } else {
    console.log("  Done.\n");
  }
}

async function remove(fontNames) {
  const fontsDir = detectFontsDir();
  let hasFailure = false;

  console.log(`\n  Fonts directory: ${fontsDir}\n`);

  for (const name of fontNames) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
      console.error(`  ✗ Invalid collection name "${name}".\n`);
      hasFailure = true;
      continue;
    }

    const fontDir = path.join(fontsDir, name);

    if (!fs.existsSync(fontDir)) {
      console.error(`  ✗ Collection "${name}" is not installed at ${fontDir}\n`);
      hasFailure = true;
      continue;
    }

    // Remove all files in the directory
    try {
      fs.rmSync(fontDir, { recursive: true, force: true });
      console.log(`  ✓ Removed ${name}\n`);
    } catch (err) {
      console.error(`  ✗ Failed to remove ${name}: ${err.message}\n`);
      hasFailure = true;
    }
  }

  if (hasFailure) {
    console.error("  Completed with errors.\n");
    process.exitCode = 1;
  } else {
    console.log("  Done.\n");
  }
}

async function init() {
  const fontsDir = detectFontsDir();

  if (fs.existsSync(fontsDir)) {
    console.log(`\n  Fonts directory already exists: ${fontsDir}\n`);
  } else {
    ensureDir(fontsDir);
    console.log(`\n  ✓ Created fonts directory: ${fontsDir}\n`);
  }

  // Create a .gitkeep
  const gitkeep = path.join(fontsDir, ".gitkeep");
  if (!fs.existsSync(gitkeep)) {
    fs.writeFileSync(gitkeep, "");
  }

  console.log("  Ready to install fonts. Run:");
  console.log("    npx @yadqasim/krdfonts install <category>/<font>\n");
}

async function list() {
  const registry = await fetchRegistry();

  const totalFonts = registry.reduce((sum, c) => sum + c.fontCount, 0);
  console.log(`\n  Available collections: ${registry.length} (${totalFonts} fonts total)\n`);

  for (const category of registry) {
    const formats = [...new Set(category.fonts.map((f) => f.format))].join(", ");
    console.log(`  ${category.slug}  (${category.name} — ${category.fontCount} fonts, ${formats})`);
    for (const font of category.fonts) {
      console.log(`    └ ${category.slug}/${font.slug}`);
    }
    console.log("");
  }

  console.log("  Install a font:       npx @yadqasim/krdfonts install <category>/<font>");
  console.log("  Install collection:   npx @yadqasim/krdfonts install <category>\n");
}

module.exports = { install, remove, init, list };
