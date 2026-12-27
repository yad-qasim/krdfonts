const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const crypto = require("crypto");

const DEFAULT_REGISTRY_URL = "https://krdfonts.yadqasim.dev/api/fonts.json";
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_REDIRECTS = 5;
const MAX_REGISTRY_BYTES = 5 * 1024 * 1024;
const MAX_FONT_BYTES = 25 * 1024 * 1024;
const SAFE_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const SAFE_FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:ttf|otf|woff2)$/i;
const SHA256_PATTERN = /^[a-f0-9]{64}$/;

function getRegistryUrl() {
  return process.env.KRDFONTS_REGISTRY || DEFAULT_REGISTRY_URL;
}

function isLoopbackHostname(hostname) {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return normalized === "localhost" || normalized === "127.0.0.1" || normalized === "::1";
}

function parseAndValidateUrl(value) {
  let parsedUrl;
  try {
    parsedUrl = new URL(value);
  } catch {
    throw new Error(`Invalid URL: ${value}`);
  }

  if (parsedUrl.username || parsedUrl.password) {
    throw new Error("URLs with embedded credentials are not allowed");
  }

  if (parsedUrl.protocol === "https:") {
    return parsedUrl;
  }

  if (parsedUrl.protocol === "http:" && isLoopbackHostname(parsedUrl.hostname)) {
    return parsedUrl;
  }

  throw new Error(`Only HTTPS registry URLs are allowed (HTTP is allowed only for localhost): ${parsedUrl.protocol}//${parsedUrl.host}`);
}

function fetch(url, options = {}, redirectCount = 0) {
  const maxBytes = options.maxBytes || MAX_FONT_BYTES;
  const timeoutMs = options.timeoutMs || REQUEST_TIMEOUT_MS;

  return new Promise((resolve, reject) => {
    let parsedUrl;
    try {
      parsedUrl = parseAndValidateUrl(url);
    } catch (err) {
      reject(err);
      return;
    }

    const client = parsedUrl.protocol === "https:" ? https : http;
    let settled = false;
    let request;

    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      callback(value);
    };
    const succeed = (value) => finish(resolve, value);
    const fail = (err) => {
      if (request && !request.destroyed) {
        request.destroy();
      }
      finish(reject, err);
    };

    const timeout = setTimeout(() => {
      fail(new Error(`Request timed out after ${timeoutMs}ms for ${url}`));
    }, timeoutMs);

    request = client.get(
      parsedUrl,
      {
        headers: {
          "user-agent": "@yad-qasim/krdfonts",
          accept: "application/octet-stream, application/json;q=0.9, */*;q=0.1",
        },
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          if (redirectCount >= MAX_REDIRECTS) {
            res.resume();
            fail(new Error(`Too many redirects for ${url}`));
            return;
          }

          let redirectUrl;
          try {
            redirectUrl = new URL(res.headers.location, parsedUrl);
          } catch {
            res.resume();
            fail(new Error(`Invalid redirect location for ${url}`));
            return;
          }

          if (redirectUrl.origin !== parsedUrl.origin) {
            res.resume();
            fail(new Error(`Cross-origin redirect rejected for ${url}`));
            return;
          }

          res.destroy();
          fetch(redirectUrl.toString(), options, redirectCount + 1).then(succeed).catch(fail);
          return;
        }

        if (res.statusCode !== 200) {
          res.resume();
          fail(new Error(`HTTP ${res.statusCode} for ${url}`));
          return;
        }

        const contentLength = Number(res.headers["content-length"]);
        if (Number.isFinite(contentLength) && contentLength > maxBytes) {
          res.resume();
          fail(new Error(`Response exceeds the ${maxBytes}-byte limit for ${url}`));
          return;
        }

        const chunks = [];
        let receivedBytes = 0;
        res.on("data", (chunk) => {
          receivedBytes += chunk.length;
          if (receivedBytes > maxBytes) {
            fail(new Error(`Response exceeds the ${maxBytes}-byte limit for ${url}`));
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => succeed(Buffer.concat(chunks)));
        res.on("error", fail);
      }
    );

    request.on("error", fail);
  });
}

function normalizeFormat(format) {
  const normalized = String(format || "").toLowerCase();
  if (normalized === "ttf" || normalized === "truetype") return "truetype";
  if (normalized === "otf" || normalized === "opentype") return "opentype";
  if (normalized === "woff2") return "woff2";
  return null;
}

function validateRegistry(registry) {
  if (!Array.isArray(registry) || registry.length === 0) {
    throw new Error("Font registry is invalid: expected a non-empty array of collections");
  }
  if (registry.length > 1000) {
    throw new Error("Font registry is invalid: too many collections");
  }

  const categorySlugs = new Set();

  for (const category of registry) {
    if (!category || typeof category !== "object" || Array.isArray(category)) {
      throw new Error("Font registry is invalid: malformed collection entry");
    }
    if (!SAFE_SLUG_PATTERN.test(category.slug || "") || category.slug.length > 100) {
      throw new Error(`Font registry is invalid: unsafe collection slug "${category.slug}"`);
    }
    if (categorySlugs.has(category.slug)) {
      throw new Error(`Font registry is invalid: duplicate collection slug "${category.slug}"`);
    }
    categorySlugs.add(category.slug);

    if (typeof category.name !== "string" || category.name.length === 0 || category.name.length > 200) {
      throw new Error(`Font registry is invalid: malformed name for collection "${category.slug}"`);
    }
    if (!Array.isArray(category.fonts) || category.fonts.length === 0 || category.fonts.length > 5000) {
      throw new Error(`Font registry is invalid: malformed font list for collection "${category.slug}"`);
    }
    if (category.fontCount !== category.fonts.length) {
      throw new Error(`Font registry is invalid: fontCount mismatch for collection "${category.slug}"`);
    }

    const fontSlugs = new Set();
    const filenames = new Set();

    for (const font of category.fonts) {
      if (!font || typeof font !== "object" || Array.isArray(font)) {
        throw new Error(`Font registry is invalid: malformed font entry in "${category.slug}"`);
      }
      if (!SAFE_SLUG_PATTERN.test(font.slug || "") || font.slug.length > 150) {
        throw new Error(`Font registry is invalid: unsafe font slug "${font.slug}" in "${category.slug}"`);
      }
      if (fontSlugs.has(font.slug)) {
        throw new Error(`Font registry is invalid: duplicate font slug "${font.slug}" in "${category.slug}"`);
      }
      fontSlugs.add(font.slug);

      if (!isSafeFilename(font.filename)) {
        throw new Error(`Font registry is invalid: unsafe filename "${font.filename}" in "${category.slug}"`);
      }
      const filenameKey = font.filename.toLowerCase();
      if (filenames.has(filenameKey)) {
        throw new Error(`Font registry is invalid: duplicate filename "${font.filename}" in "${category.slug}"`);
      }
      filenames.add(filenameKey);

      const normalizedFormat = normalizeFormat(font.format);
      const extension = path.extname(font.filename).toLowerCase();
      const expectedFormat = extension === ".ttf" ? "truetype" : extension === ".otf" ? "opentype" : "woff2";
      if (!normalizedFormat || normalizedFormat !== expectedFormat) {
        throw new Error(`Font registry is invalid: format mismatch for "${font.filename}" in "${category.slug}"`);
      }

      if (typeof font.name !== "string" || font.name.length === 0 || font.name.length > 200) {
        throw new Error(`Font registry is invalid: malformed font name for "${font.slug}" in "${category.slug}"`);
      }
      if (!/^[1-9]00$/.test(font.weight || "")) {
        throw new Error(`Font registry is invalid: malformed weight for "${font.slug}" in "${category.slug}"`);
      }
      if (!["normal", "italic", "oblique"].includes(font.style)) {
        throw new Error(`Font registry is invalid: malformed style for "${font.slug}" in "${category.slug}"`);
      }
      if (!Number.isSafeInteger(font.size) || font.size <= 0 || font.size > MAX_FONT_BYTES) {
        throw new Error(`Font registry is invalid: missing or malformed size for "${font.slug}" in "${category.slug}"`);
      }
      if (!SHA256_PATTERN.test(font.sha256 || "")) {
        throw new Error(`Font registry is invalid: missing or malformed sha256 for "${font.slug}" in "${category.slug}"`);
      }
    }
  }

  return registry;
}

async function fetchRegistry() {
  const registryUrl = getRegistryUrl();
  let data;
  try {
    data = await fetch(registryUrl, { maxBytes: MAX_REGISTRY_BYTES });
  } catch (err) {
    throw new Error(
      `Failed to fetch font registry: ${err.message}\nRegistry URL: ${registryUrl}\nMake sure the krdfonts website is running or set KRDFONTS_REGISTRY env variable.`
    );
  }

  let registry;
  try {
    registry = JSON.parse(data.toString("utf-8"));
  } catch {
    throw new Error("Font registry response was not valid JSON");
  }

  return validateRegistry(registry);
}

function detectFontsDir(cwd = process.cwd()) {
  if (
    fs.existsSync(path.join(cwd, "next.config.js")) ||
    fs.existsSync(path.join(cwd, "next.config.ts")) ||
    fs.existsSync(path.join(cwd, "next.config.mjs"))
  ) {
    return path.join(cwd, "public", "fonts");
  }

  if (fs.existsSync(path.join(cwd, "vite.config.js")) || fs.existsSync(path.join(cwd, "vite.config.ts"))) {
    return path.join(cwd, "public", "fonts");
  }

  if (fs.existsSync(path.join(cwd, "public", "index.html"))) {
    const pkg = readPackageJson(cwd);
    if (pkg && pkg.dependencies && pkg.dependencies["react-scripts"]) {
      return path.join(cwd, "public", "fonts");
    }
  }

  if (fs.existsSync(path.join(cwd, "src"))) {
    return path.join(cwd, "public", "fonts");
  }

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

function ensureDir(dir) {
  if (fs.existsSync(dir)) {
    if (!fs.statSync(dir).isDirectory()) {
      throw new Error(`Path exists but is not a directory: ${dir}`);
    }
    return;
  }
  fs.mkdirSync(dir, { recursive: true });
}

function isSafeFilename(filename) {
  return typeof filename === "string" && filename.length <= 255 && SAFE_FILENAME_PATTERN.test(filename);
}

function escapeCssString(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/[\r\n\f]/g, " ");
}

function generateStyleCss(fonts) {
  let css = "";
  for (const font of fonts) {
    if (!SAFE_SLUG_PATTERN.test(font.slug || "") || !isSafeFilename(font.filename)) {
      throw new Error(`Cannot generate CSS for unsafe font metadata: ${font.slug || font.filename}`);
    }
    const format = normalizeFormat(font.format);
    css += `@font-face {
  font-family: '${escapeCssString(font.slug)}';
  src: url('./${encodeURIComponent(font.filename)}') format('${format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}

`;
  }
  return css;
}

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function validateFontBytes(data, font) {
  if (!Buffer.isBuffer(data) || data.length === 0) {
    throw new Error("download was empty");
  }
  if (data.length > MAX_FONT_BYTES) {
    throw new Error(`download exceeds the ${MAX_FONT_BYTES}-byte limit`);
  }
  if (font.size !== undefined && data.length !== font.size) {
    throw new Error(`size mismatch (expected ${font.size} bytes, received ${data.length})`);
  }
  if (font.sha256 !== undefined) {
    const actualHash = sha256(data);
    if (actualHash !== font.sha256) {
      throw new Error(`sha256 mismatch (expected ${font.sha256}, received ${actualHash})`);
    }
  }

  const magic = data.subarray(0, 4).toString("hex");
  const extension = path.extname(font.filename).toLowerCase();
  const validMagic =
    extension === ".ttf"
      ? magic === "00010000"
      : extension === ".otf"
        ? magic === "00010000" || magic === "4f54544f"
        : magic === "774f4632";

  if (!validMagic) {
    throw new Error(`file signature does not match ${extension}`);
  }
}

function writeFileAtomic(filePath, data) {
  const directory = path.dirname(filePath);
  const tempPath = path.join(
    directory,
    `.${path.basename(filePath)}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );

  fs.writeFileSync(tempPath, data, { flag: "wx" });
  try {
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    try {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    } catch {
    }
    throw err;
  }
}

function replaceFile(sourcePath, targetPath) {
  fs.renameSync(sourcePath, targetPath);
}

function getApiBasePath(registryUrl) {
  const parsedUrl = parseAndValidateUrl(registryUrl);
  if (!parsedUrl.pathname.endsWith("/api/fonts.json")) {
    throw new Error("Registry URL must end with /api/fonts.json");
  }
  return parsedUrl.pathname.slice(0, -"/fonts.json".length);
}

function buildFontFileUrl(registryUrl, categorySlug, filename) {
  const parsedUrl = parseAndValidateUrl(registryUrl);
  const apiBasePath = getApiBasePath(registryUrl);
  const fontPath = `${apiBasePath}/font-file/${encodeURIComponent(categorySlug)}/${encodeURIComponent(filename)}`;
  return new URL(fontPath, parsedUrl.origin).toString();
}

function getInstalledFonts(category, fontDir) {
  return category.fonts.filter((font) => {
    try {
      return fs.statSync(path.join(fontDir, font.filename)).isFile();
    } catch {
      return false;
    }
  });
}

async function installTarget(registryUrl, category, fontsToInstall, fontsDir, specificFontSlug) {
  if (specificFontSlug) {
    console.log(`  Installing ${fontsToInstall[0].name} from ${category.name}...`);
  } else {
    console.log(`  Installing ${category.name} (${category.slug}) — ${category.fonts.length} fonts...`);
  }

  ensureDir(fontsDir);
  const stagingDir = fs.mkdtempSync(path.join(fontsDir, ".krdfonts-"));
  const stagedFonts = [];

  try {
    for (const font of fontsToInstall) {
      try {
        const fileUrl = buildFontFileUrl(registryUrl, category.slug, font.filename);
        const data = await fetch(fileUrl, { maxBytes: MAX_FONT_BYTES });
        validateFontBytes(data, font);

        const stagedPath = path.join(stagingDir, font.filename);
        fs.writeFileSync(stagedPath, data, { flag: "wx" });
        stagedFonts.push({ font, stagedPath });
      } catch (err) {
        throw new Error(`${font.filename}: ${err.message}`);
      }
    }

    const fontDir = path.join(fontsDir, category.slug);
    ensureDir(fontDir);

    for (const { font, stagedPath } of stagedFonts) {
      replaceFile(stagedPath, path.join(fontDir, font.filename));
      console.log(`    ✓ ${font.filename}`);
    }

    const installedFonts = getInstalledFonts(category, fontDir);
    writeFileAtomic(path.join(fontDir, "style.css"), generateStyleCss(installedFonts));

    console.log(`    ✓ style.css`);
    console.log(`  ✓ ${specificFontSlug ? fontsToInstall[0].name : category.name} installed.\n`);
    return true;
  } catch (err) {
    console.error(`  ✗ Failed to install ${specificFontSlug || category.slug}: ${err.message}\n`);
    return false;
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

async function install(fontNames) {
  const registryUrl = getRegistryUrl();
  const registry = await fetchRegistry();
  const fontsDir = detectFontsDir();
  let hasFailure = false;

  console.log(`\n  Fonts directory: ${fontsDir}\n`);

  for (const name of fontNames) {
    const parts = name.split("/");
    if (parts.length > 2 || parts.some((part) => part.length === 0)) {
      console.error(`  ✗ Invalid font target "${name}". Use <category> or <category>/<font>.\n`);
      hasFailure = true;
      continue;
    }

    const categoryName = parts[0].toLowerCase();
    const specificFontSlug = parts.length === 2 ? parts[1].toLowerCase() : null;
    if (
      !SAFE_SLUG_PATTERN.test(categoryName) ||
      (specificFontSlug && !SAFE_SLUG_PATTERN.test(specificFontSlug))
    ) {
      console.error(`  ✗ Invalid font target "${name}". Use lowercase collection and font slugs.\n`);
      hasFailure = true;
      continue;
    }

    const category = registry.find((entry) => entry.slug === categoryName);
    if (!category) {
      console.error(`  ✗ Collection "${categoryName}" not found in registry.`);
      console.error(`    Run "npx @yad-qasim/krdfonts list" to see available collections.\n`);
      hasFailure = true;
      continue;
    }

    let fontsToInstall = category.fonts;
    if (specificFontSlug) {
      const matched = category.fonts.find((font) => font.slug === specificFontSlug);
      if (!matched) {
        console.error(`  ✗ Font "${specificFontSlug}" not found in ${category.name}.`);
        console.error(`    Available fonts in ${category.slug}:`);
        for (const font of category.fonts) {
          console.error(`      - ${font.slug}`);
        }
        console.error("");
        hasFailure = true;
        continue;
      }
      fontsToInstall = [matched];
    }

    const installed = await installTarget(registryUrl, category, fontsToInstall, fontsDir, specificFontSlug);
    if (!installed) {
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

async function remove(fontNames) {
  const fontsDir = detectFontsDir();
  let hasFailure = false;

  console.log(`\n  Fonts directory: ${fontsDir}\n`);

  for (const name of fontNames) {
    if (!SAFE_SLUG_PATTERN.test(name)) {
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

    try {
      const stat = fs.lstatSync(fontDir);
      if (stat.isSymbolicLink()) {
        fs.unlinkSync(fontDir);
      } else {
        fs.rmSync(fontDir, { recursive: true, force: true });
      }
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

  const alreadyExists = fs.existsSync(fontsDir);
  ensureDir(fontsDir);
  if (alreadyExists) {
    console.log(`\n  Fonts directory already exists: ${fontsDir}\n`);
  } else {
    console.log(`\n  ✓ Created fonts directory: ${fontsDir}\n`);
  }

  const gitkeep = path.join(fontsDir, ".gitkeep");
  if (!fs.existsSync(gitkeep)) {
    fs.writeFileSync(gitkeep, "");
  }

  console.log("  Ready to install fonts. Run:");
  console.log("    npx @yad-qasim/krdfonts install <category>/<font>\n");
}

async function list() {
  const registry = await fetchRegistry();

  const totalFonts = registry.reduce((sum, category) => sum + category.fontCount, 0);
  console.log(`\n  Available collections: ${registry.length} (${totalFonts} fonts total)\n`);

  for (const category of registry) {
    const formats = [...new Set(category.fonts.map((font) => font.format))].join(", ");
    console.log(`  ${category.slug}  (${category.name} — ${category.fontCount} fonts, ${formats})`);
    for (const font of category.fonts) {
      console.log(`    └ ${category.slug}/${font.slug}`);
    }
    console.log("");
  }

  console.log("  Install a font:       npx @yad-qasim/krdfonts install <category>/<font>");
  console.log("  Install collection:   npx @yad-qasim/krdfonts install <category>\n");
}

module.exports = { install, remove, init, list };
