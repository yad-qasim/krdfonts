const assert = require("assert/strict");
const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const CLI = path.join(__dirname, "..", "bin", "krdfonts.js");
const tempDirs = [];

function makeTtf(fillByte) {
  const data = Buffer.alloc(128, fillByte);
  data[0] = 0x00;
  data[1] = 0x01;
  data[2] = 0x00;
  data[3] = 0x00;
  return data;
}

const fontA = makeTtf(11);
const fontB = makeTtf(22);
const invalidFont = Buffer.alloc(128, 33);

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function fontEntry(slug, filename, data, overrides = {}) {
  return {
    slug,
    name: slug.replace(/-/g, " "),
    filename,
    format: "ttf",
    weight: "400",
    style: "normal",
    size: data.length,
    sha256: sha256(data),
    ...overrides,
  };
}

function collection(slug, fonts) {
  return {
    slug,
    name: slug.replace(/-/g, " "),
    languages: ["Kurdish"],
    fontCount: fonts.length,
    fonts,
  };
}

function defaultRegistry() {
  return [
    collection("test-fonts", [
      fontEntry("testfont", "testfont.ttf", fontA),
      fontEntry("secondfont", "secondfont.ttf", fontB),
    ]),
    collection("bad-hash", [
      fontEntry("testfont", "testfont.ttf", fontA, { sha256: "0".repeat(64) }),
    ]),
    collection("bad-size", [
      fontEntry("testfont", "testfont.ttf", fontA, { size: fontA.length + 1 }),
    ]),
    collection("bad-signature", [
      fontEntry("badfont", "badfont.ttf", invalidFont),
    ]),
    collection("missing-fonts", [fontEntry("missing", "missing.ttf", fontA)]),
    collection("mixed-fonts", [
      fontEntry("testfont", "testfont.ttf", fontA),
      fontEntry("missing", "missing.ttf", fontA),
    ]),
    collection("corrupt-fonts", [fontEntry("testfont", "testfont.ttf", fontA)]),
    collection("redirect-fonts", [fontEntry("redirect", "redirect.ttf", fontA)]),
    collection("downgrade-fonts", [fontEntry("redirect", "redirect.ttf", fontA)]),
  ];
}

function traversalRegistry() {
  return [
    collection("evil-fonts", [
      fontEntry("evil", "../evil.ttf", fontA),
    ]),
  ];
}

function missingIntegrityRegistry() {
  const font = fontEntry("testfont", "testfont.ttf", fontA);
  delete font.size;
  delete font.sha256;
  return [collection("test-fonts", [font])];
}

let registryMode = "default";

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");

  if (url.pathname === "/api/fonts.json") {
    res.setHeader("content-type", "application/json");
    if (registryMode === "invalid-json") {
      res.end("{not-json");
      return;
    }
    let registry = defaultRegistry();
    if (registryMode === "traversal") registry = traversalRegistry();
    if (registryMode === "missing-integrity") registry = missingIntegrityRegistry();
    res.end(JSON.stringify(registry));
    return;
  }

  if (url.pathname === "/real.ttf") {
    res.end(fontA);
    return;
  }

  if (url.pathname.startsWith("/api/font-file/")) {
    const parts = url.pathname.split("/");
    const categorySlug = decodeURIComponent(parts[3] || "");
    const filename = decodeURIComponent(parts.slice(4).join("/"));

    if (categorySlug === "redirect-fonts") {
      res.writeHead(302, { location: "/real.ttf" });
      res.end();
      return;
    }

    if (categorySlug === "downgrade-fonts") {
      res.writeHead(302, { location: "http://example.com/real.ttf" });
      res.end();
      return;
    }

    if (filename === "testfont.ttf") {
      if (categorySlug === "corrupt-fonts") {
        const corrupted = Buffer.from(fontA);
        corrupted[10] ^= 0xff;
        res.end(corrupted);
      } else {
        res.end(fontA);
      }
      return;
    }
    if (filename === "badfont.ttf") {
      res.end(invalidFont);
      return;
    }
    if (filename === "secondfont.ttf") {
      res.end(fontB);
      return;
    }

    res.writeHead(404);
    res.end("not found");
    return;
  }

  res.writeHead(404);
  res.end("not found");
});

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "krdfonts-cli-test-"));
  tempDirs.push(dir);
  return dir;
}

function run(args, cwd, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI, ...args], {
      cwd,
      env: {
        ...process.env,
        KRDFONTS_REGISTRY: registryUrl,
        ...env,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.once("error", reject);
    child.once("close", (status) => {
      resolve({ status, stdout, stderr });
    });
  });
}

function assertSuccess(result, message) {
  assert.equal(result.status, 0, `${message}\nstdout:\n${result.stdout}\nstderr:\n${result.stderr}`);
}

function assertFailure(result, message) {
  assert.notEqual(result.status, 0, `${message}\nstdout:\n${result.stdout}\nstderr:\n${result.stderr}`);
}

let registryUrl = "";
const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test("help prints usage", async () => {
  const result = await run([], makeTempDir());
  assertSuccess(result, "help should exit successfully");
  assert.match(result.stdout, /Usage:/);
  assert.match(result.stdout, /@yad-qasim\/krdfonts/);
});

test("version prints the package version", async () => {
  const result = await run(["--version"], makeTempDir());
  assertSuccess(result, "version should exit successfully");
  assert.match(result.stdout.trim(), /^\d+\.\d+\.\d+$/);
});

test("init creates a generic fonts directory", async () => {
  const cwd = makeTempDir();
  const result = await run(["init"], cwd);
  assertSuccess(result, "init should exit successfully");
  assert.equal(fs.existsSync(path.join(cwd, "fonts", ".gitkeep")), true);
});

test("init rejects a fonts path that is not a directory", async () => {
  const cwd = makeTempDir();
  fs.writeFileSync(path.join(cwd, "fonts"), "not a directory");
  const result = await run(["init"], cwd);
  assertFailure(result, "init should reject a file at the fonts path");
  assert.match(result.stderr, /not a directory/);
});

test("init detects a Next.js project public directory", async () => {
  const cwd = makeTempDir();
  fs.writeFileSync(path.join(cwd, "next.config.js"), "module.exports = {}\n");
  const result = await run(["init"], cwd);
  assertSuccess(result, "Next.js init should exit successfully");
  assert.equal(fs.existsSync(path.join(cwd, "public", "fonts", ".gitkeep")), true);
});

test("list prints validated registry data", async () => {
  const result = await run(["list"], makeTempDir());
  assertSuccess(result, "list should exit successfully");
  assert.match(result.stdout, /test-fonts/);
  assert.match(result.stdout, /test-fonts\/testfont/);
});

test("install downloads a verified font and generates CSS", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "test-fonts/testfont"], cwd);
  assertSuccess(result, "specific font install should succeed");

  const fontPath = path.join(cwd, "fonts", "test-fonts", "testfont.ttf");
  const cssPath = path.join(cwd, "fonts", "test-fonts", "style.css");
  assert.equal(fs.readFileSync(fontPath).equals(fontA), true);
  assert.equal(sha256(fs.readFileSync(fontPath)), sha256(fontA));

  const css = fs.readFileSync(cssPath, "utf8");
  assert.match(css, /font-family: 'testfont'/);
  assert.match(css, /url\('\.\/testfont\.ttf'\) format\('truetype'\)/);
  assert.match(css, /font-display: swap/);
});

test("separate single-font installs regenerate cumulative CSS", async () => {
  const cwd = makeTempDir();
  assertSuccess(await run(["install", "test-fonts/testfont"], cwd), "first font should install");
  assertSuccess(await run(["install", "test-fonts/secondfont"], cwd), "second font should install");

  const css = fs.readFileSync(path.join(cwd, "fonts", "test-fonts", "style.css"), "utf8");
  assert.equal((css.match(/@font-face/g) || []).length, 2);
  assert.match(css, /font-family: 'testfont'/);
  assert.match(css, /font-family: 'secondfont'/);
});

test("whole collection install succeeds", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "test-fonts"], cwd);
  assertSuccess(result, "collection install should succeed");
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "test-fonts", "testfont.ttf")), true);
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "test-fonts", "secondfont.ttf")), true);
});

test("invalid install target exits nonzero", async () => {
  const result = await run(["install", "bad//target"], makeTempDir());
  assertFailure(result, "invalid target should fail");
  assert.match(result.stderr, /Invalid font target/);
});

test("hash mismatch exits nonzero without writing the font", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "bad-hash/testfont"], cwd);
  assertFailure(result, "hash mismatch should fail");
  assert.match(result.stderr, /sha256 mismatch/);
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "bad-hash", "testfont.ttf")), false);
});

test("corrupted download bytes are rejected and removed", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "corrupt-fonts/testfont"], cwd);
  assertFailure(result, "corrupted download should fail");
  assert.match(result.stderr, /sha256 mismatch/);
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "corrupt-fonts", "testfont.ttf")), false);
});

test("size mismatch exits nonzero without writing the font", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "bad-size/testfont"], cwd);
  assertFailure(result, "size mismatch should fail");
  assert.match(result.stderr, /size mismatch/);
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "bad-size", "testfont.ttf")), false);
});

test("invalid font signature exits nonzero without writing the font", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "bad-signature/badfont"], cwd);
  assertFailure(result, "invalid font signature should fail");
  assert.match(result.stderr, /file signature/);
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "bad-signature", "badfont.ttf")), false);
});

test("collection download failure does not commit partial fonts", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "mixed-fonts"], cwd);
  assertFailure(result, "mixed collection should fail");
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "mixed-fonts", "testfont.ttf")), false);
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "mixed-fonts", "style.css")), false);
});

test("same-origin font redirect succeeds", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "redirect-fonts/redirect"], cwd);
  assertSuccess(result, "redirect install should succeed");
  assert.equal(fs.readFileSync(path.join(cwd, "fonts", "redirect-fonts", "redirect.ttf")).equals(fontA), true);
});

test("HTTPS downgrade redirect is rejected", async () => {
  const cwd = makeTempDir();
  const result = await run(["install", "downgrade-fonts/redirect"], cwd);
  assertFailure(result, "downgrade redirect should fail");
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "downgrade-fonts", "redirect.ttf")), false);
});

test("malformed registry JSON exits nonzero", async () => {
  registryMode = "invalid-json";
  try {
    const result = await run(["list"], makeTempDir());
    assertFailure(result, "malformed registry should fail");
    assert.match(result.stderr, /not valid JSON/);
  } finally {
    registryMode = "default";
  }
});

test("path traversal filename in registry is rejected before download", async () => {
  registryMode = "traversal";
  try {
    const result = await run(["install", "evil-fonts/evil"], makeTempDir());
    assertFailure(result, "malicious registry should fail");
    assert.match(result.stderr, /unsafe filename/);
  } finally {
    registryMode = "default";
  }
});

test("registry entries without integrity metadata are rejected", async () => {
  registryMode = "missing-integrity";
  try {
    const result = await run(["install", "test-fonts/testfont"], makeTempDir());
    assertFailure(result, "registry without integrity metadata should fail");
    assert.match(result.stderr, /missing or malformed (size|sha256)/);
  } finally {
    registryMode = "default";
  }
});

test("non-local HTTP registry is rejected", async () => {
  const result = await run(["list"], makeTempDir(), {
    KRDFONTS_REGISTRY: "http://example.com/api/fonts.json",
  });
  assertFailure(result, "non-local HTTP registry should fail");
  assert.match(result.stderr, /Only HTTPS registry URLs are allowed/);
});

test("remove deletes an installed collection and rejects invalid names", async () => {
  const cwd = makeTempDir();
  assertSuccess(await run(["install", "test-fonts/testfont"], cwd), "install before remove should succeed");
  assertSuccess(await run(["remove", "test-fonts"], cwd), "remove should succeed");
  assert.equal(fs.existsSync(path.join(cwd, "fonts", "test-fonts")), false);
  assertFailure(await run(["remove", "../test-fonts"], cwd), "unsafe remove target should fail");
});

async function main() {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  registryUrl = `http://127.0.0.1:${server.address().port}/api/fonts.json`;

  let failures = 0;
  for (const { name, fn } of tests) {
    try {
      await fn();
      console.log(`✓ ${name}`);
    } catch (err) {
      failures++;
      console.error(`✗ ${name}`);
      console.error(err.stack || err);
    }
  }

  await new Promise((resolve) => server.close(resolve));
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`\n${failures} CLI test${failures === 1 ? "" : "s"} failed`);
    process.exit(1);
  }
  console.log(`\n${tests.length} CLI tests passed`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
