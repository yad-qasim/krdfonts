#!/usr/bin/env node
"use strict";

const { spawn } = require("child_process");
const crypto = require("crypto");
const net = require("net");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const NEXT_BIN = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
const FULL = process.argv.includes("--full");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, child, output) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`next start exited early with code ${child.exitCode}\n${output()}`);
    }
    try {
      const response = await fetch(`${baseUrl}/api/fonts.json`);
      if (response.ok) return;
    } catch {
      // Server is not ready yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for the production server\n${output()}`);
}

async function expectStatus(baseUrl, pathname, expected, options = {}) {
  const response = await fetch(baseUrl + pathname, { redirect: "manual", ...options });
  assert(
    response.status === expected,
    `${pathname}: expected HTTP ${expected}, received ${response.status}`
  );
  return response;
}

function expectSecurityHeaders(response, pathname) {
  assert(response.headers.get("x-content-type-options") === "nosniff", `${pathname}: missing nosniff`);
  assert(response.headers.get("x-frame-options") === "DENY", `${pathname}: missing frame denial`);
  assert(response.headers.get("referrer-policy") === "strict-origin-when-cross-origin", `${pathname}: missing referrer policy`);
  assert(response.headers.get("permissions-policy")?.includes("camera=()"), `${pathname}: missing permissions policy`);
  assert(response.headers.get("cross-origin-opener-policy") === "same-origin", `${pathname}: missing COOP`);
}

function expectHtmlCsp(html, response, pathname) {
  const csp = response.headers.get("content-security-policy");
  assert(csp, `${pathname}: missing Content-Security-Policy`);
  assert(csp.includes("default-src 'self'"), `${pathname}: CSP default-src is incorrect`);
  assert(csp.includes("object-src 'none'"), `${pathname}: CSP object-src is incorrect`);
  assert(csp.includes("frame-ancestors 'none'"), `${pathname}: CSP frame-ancestors is incorrect`);
  assert(csp.includes("'strict-dynamic'"), `${pathname}: CSP missing strict-dynamic`);

  const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
  assert(nonce, `${pathname}: CSP missing nonce`);
  const scriptTags = [...html.matchAll(/<script\b[^>]*>/gi)].map((match) => match[0]);
  assert(scriptTags.length > 0, `${pathname}: expected Next.js script tags`);
  const unnonced = scriptTags.filter((tag) => !tag.includes(`nonce="${nonce}"`));
  assert(unnonced.length === 0, `${pathname}: found ${unnonced.length} script tags without the CSP nonce`);
  assert(!/<style\b/i.test(html), `${pathname}: unexpected inline style tag`);
}

async function runSmoke(baseUrl) {
  const home = await expectStatus(baseUrl, "/", 200);
  expectSecurityHeaders(home, "/");
  const homeHtml = await home.text();
  expectHtmlCsp(homeHtml, home, "/");

  const category = await expectStatus(baseUrl, "/fonts/rudaw-fonts", 200);
  expectSecurityHeaders(category, "/fonts/rudaw-fonts");
  const categoryHtml = await category.text();
  expectHtmlCsp(categoryHtml, category, "/fonts/rudaw-fonts");
  assert(categoryHtml.includes('<title>Rudaw Fonts — krdfont</title>'), "category metadata title missing");
  assert(categoryHtml.includes('href="/font-css/rudaw-fonts.css"'), "category font stylesheet missing");

  const detail = await expectStatus(baseUrl, "/fonts/rudaw-fonts/rudawbold", 200);
  expectSecurityHeaders(detail, "/fonts/rudaw-fonts/rudawbold");
  const detailHtml = await detail.text();
  expectHtmlCsp(detailHtml, detail, "/fonts/rudaw-fonts/rudawbold");
  assert(detailHtml.includes('<title>Rudawbold — krdfont</title>'), "font metadata title missing");
  assert(detailHtml.includes('href="/font-css/rudaw-fonts.css"'), "font stylesheet missing");
  assert(detailHtml.includes('href="/fonts/rudaw-fonts/rudawbold.ttf"'), "font preload missing");

  const registryResponse = await expectStatus(baseUrl, "/api/fonts.json", 200);
  expectSecurityHeaders(registryResponse, "/api/fonts.json");
  const registry = await registryResponse.json();
  assert(Array.isArray(registry), "registry response must remain backward-compatible as an array");
  for (const collection of registry) {
    assert(collection.fontCount === collection.fonts.length, `${collection.slug}: fontCount does not match fonts array`);
  }
  const totalFonts = registry.reduce((sum, collection) => sum + collection.fonts.length, 0);
  assert(totalFonts === 972, `registry total font count expected 972, received ${totalFonts}`);
  assert(registry.length === 20, `registry expected 20 categories, received ${registry.length}`);
  assert(!("dirName" in registry[0]), "registry unexpectedly exposes internal dirName");
  const rudaw = registry.find((item) => item.slug === "rudaw-fonts");
  assert(rudaw, "registry missing rudaw-fonts");
  const rudawbold = rudaw.fonts.find((font) => font.slug === "rudawbold");
  assert(rudawbold, "registry missing rudawbold");
  assert(/^[a-f0-9]{64}$/.test(rudawbold.sha256), "rudawbold sha256 metadata malformed");
  assert(Number.isSafeInteger(rudawbold.size) && rudawbold.size > 0, "rudawbold size metadata malformed");

  const staticCssResponse = await expectStatus(baseUrl, "/font-css/rudaw-fonts.css", 200);
  const staticCss = await staticCssResponse.text();
  assert(staticCss.includes("font-family: 'rudawbold'"), "generated static CSS missing font family");
  assert(staticCss.includes("font-display: swap"), "generated static CSS missing font-display");
  assert(staticCssResponse.headers.get("access-control-allow-origin") === "*", "font CSS missing CORS header");
  assert(staticCssResponse.headers.get("cross-origin-resource-policy") === "cross-origin", "font CSS missing CORP");
  assert(staticCssResponse.headers.get("cache-control") === "public, max-age=3600, stale-while-revalidate=86400", "font CSS cache policy incorrect");

  const apiCssResponse = await expectStatus(baseUrl, "/api/css/rudaw-fonts", 200);
  const apiCss = await apiCssResponse.text();
  assert(apiCss === staticCss, "API CSS differs from generated static CSS");

  const redirectTargets = [
    "/api/font-file/rudaw-fonts/rudawbold.ttf",
    "/api/download/rudaw-fonts/rudawbold.ttf",
    "/api/download/rudaw-fonts?font=rudawbold.ttf",
  ];
  for (const target of redirectTargets) {
    const redirect = await expectStatus(baseUrl, target, 302);
    assert(redirect.headers.get("location") === "/fonts/rudaw-fonts/rudawbold.ttf", `${target}: incorrect redirect location`);
    assert(redirect.headers.get("access-control-allow-origin") === "*", `${target}: missing CORS header`);
  }

  const fontResponse = await expectStatus(baseUrl, "/fonts/rudaw-fonts/rudawbold.ttf", 200);
  const fontBuffer = Buffer.from(await fontResponse.arrayBuffer());
  assert(sha256(fontBuffer) === rudawbold.sha256, "served font SHA-256 does not match registry metadata");
  assert(fontResponse.headers.get("access-control-allow-origin") === "*", "static font missing CORS header");
  assert(fontResponse.headers.get("cross-origin-resource-policy") === "cross-origin", "static font missing CORP");
  assert(fontResponse.headers.get("cache-control") === "public, max-age=86400, stale-while-revalidate=604800", "static font cache policy incorrect");
  expectSecurityHeaders(fontResponse, "/fonts/rudaw-fonts/rudawbold.ttf");

  const malformedPaths = [
    "/api/font-file/rudaw-fonts/%25",
    "/api/font-file/rudaw-fonts/rudawbold%252Ettf",
    "/api/font-file/rudaw-fonts/..%2Frudawbold.ttf",
    "/api/font-file/rudaw-fonts/not-a-font.ttf",
    "/api/download/not-a-collection/not-a-font.ttf",
    "/fonts/not-a-collection/not-a-font.ttf",
  ];
  for (const malformed of malformedPaths) {
    const response = await fetch(baseUrl + malformed, { redirect: "manual" });
    assert(response.status < 500, `${malformed}: unexpected server error ${response.status}`);
    assert(response.status === 404 || response.status === 400, `${malformed}: expected 400/404, received ${response.status}`);
    await response.arrayBuffer();
  }

  const missingPage = await expectStatus(baseUrl, "/fonts/not-a-collection", 404);
  const missingHtml = await missingPage.text();
  assert(missingHtml.includes("Font or page not found"), "custom 404 page missing");
  expectHtmlCsp(missingHtml, missingPage, "/fonts/not-a-collection");

  const openGraph = await expectStatus(baseUrl, "/opengraph-image", 200);
  assert(openGraph.headers.get("content-type")?.includes("image/png"), "OpenGraph response is not a PNG");

  const caseStudy = await expectStatus(baseUrl, "/case-study.html", 200);
  assert(caseStudy.headers.get("content-security-policy")?.includes("script-src 'none'"), "case study missing locked-down CSP");
  await caseStudy.arrayBuffer();

  if (FULL) {
    const items = [];
    for (const collection of registry) {
      for (const font of collection.fonts) {
        items.push({ collection: collection.slug, font });
      }
    }

    const concurrency = 24;
    let cursor = 0;
    async function worker() {
      while (cursor < items.length) {
        const item = items[cursor++];
        const pathname = `/fonts/${item.collection}/${encodeURIComponent(item.font.filename)}`;
        const response = await fetch(baseUrl + pathname, { method: "HEAD" });
        assert(response.status === 200, `${pathname}: expected HTTP 200, received ${response.status}`);
        const length = Number(response.headers.get("content-length"));
        assert(length === item.font.size, `${pathname}: content-length ${length} did not match ${item.font.size}`);
      }
    }
    await Promise.all(Array.from({ length: concurrency }, worker));
    console.log(`Verified HTTP availability and sizes for all ${items.length} font files`);
  }
}

async function main() {
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const stdout = [];
  const stderr = [];
  const child = spawn(process.execPath, [NEXT_BIN, "start", "-p", String(port)], {
    cwd: ROOT,
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => stdout.push(String(chunk)));
  child.stderr.on("data", (chunk) => stderr.push(String(chunk)));
  const output = () => stdout.join("") + stderr.join("");

  try {
    await waitForServer(baseUrl, child, output);
    await runSmoke(baseUrl);
    console.log("Production smoke validation passed");
  } finally {
    child.kill();
    await new Promise((resolve) => {
      const timeout = setTimeout(resolve, 3000);
      child.once("exit", () => {
        clearTimeout(timeout);
        resolve();
      });
    });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
