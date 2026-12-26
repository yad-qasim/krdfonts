const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const SOURCE = path.join(__dirname, "..", "..", "fonts");
const DEST = path.join(__dirname, "..", "public", "fonts");
const SAFE_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const SAFE_FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:ttf|otf|woff2)$/i;

function copyFileAtomic(srcPath, destPath, srcStat) {
  const tempPath = path.join(
    path.dirname(destPath),
    `.${path.basename(destPath)}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );

  try {
    fs.copyFileSync(srcPath, tempPath);
    fs.utimesSync(tempPath, srcStat.atime, srcStat.mtime);
    fs.renameSync(tempPath, destPath);
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    throw err;
  }
}

function copyDir(src, dest, relativeDir = "") {
  if (!fs.existsSync(src)) {
    throw new Error(`Source fonts directory not found: ${src}`);
  }

  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  const sourceNames = new Set(entries.map((entry) => entry.name));
  let copied = 0;

  for (const entry of fs.readdirSync(dest, { withFileTypes: true })) {
    if (!sourceNames.has(entry.name)) {
      fs.rmSync(path.join(dest, entry.name), { recursive: true, force: true });
    }
  }

  for (const entry of entries) {
    const relativePath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      if (!SAFE_SLUG_PATTERN.test(entry.name)) {
        throw new Error(`Unsafe font directory name: ${relativePath}`);
      }
      if (fs.existsSync(destPath) && !fs.statSync(destPath).isDirectory()) {
        fs.rmSync(destPath, { recursive: true, force: true });
      }
      copied += copyDir(srcPath, destPath, relativePath);
      continue;
    }

    if (!entry.isFile()) {
      throw new Error(`Symbolic links and special files are not allowed in the font inventory: ${relativePath}`);
    }
    if (!SAFE_FILENAME_PATTERN.test(entry.name)) {
      throw new Error(`Unsafe or unsupported font filename: ${relativePath}`);
    }

    const srcStat = fs.statSync(srcPath);
    let shouldCopy = true;
    if (fs.existsSync(destPath)) {
      const destStat = fs.statSync(destPath);
      if (!destStat.isFile()) {
        fs.rmSync(destPath, { recursive: true, force: true });
      } else {
        shouldCopy =
          destStat.size !== srcStat.size ||
          Math.abs(destStat.mtimeMs - srcStat.mtimeMs) > 1;
      }
    }

    if (shouldCopy) {
      copyFileAtomic(srcPath, destPath, srcStat);
      copied++;
    }
  }

  return copied;
}

console.log("Copying fonts to public/fonts/ ...");
console.log("  From:", SOURCE);
console.log("  To:  ", DEST);
try {
  const copied = copyDir(SOURCE, DEST);
  console.log(`Done. Copied ${copied} updated file${copied === 1 ? "" : "s"}.`);
} catch (err) {
  console.error(`Font copy failed: ${err.message}`);
  process.exit(1);
}
