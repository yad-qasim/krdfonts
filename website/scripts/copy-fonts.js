const fs = require("fs");
const path = require("path");

const SOURCE = path.join(__dirname, "..", "..", "fonts");
const DEST = path.join(__dirname, "..", "public", "fonts");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.log("  Source fonts directory not found:", src);
    return 0;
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
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      if (fs.existsSync(destPath) && !fs.statSync(destPath).isDirectory()) {
        fs.rmSync(destPath, { recursive: true, force: true });
      }
      copied += copyDir(srcPath, destPath);
      continue;
    }

    const srcStat = fs.statSync(srcPath);
    let shouldCopy = true;
    if (fs.existsSync(destPath)) {
      const destStat = fs.statSync(destPath);
      shouldCopy =
        !destStat.isFile() ||
        destStat.size !== srcStat.size ||
        Math.abs(destStat.mtimeMs - srcStat.mtimeMs) > 1;
    }

    if (shouldCopy) {
      fs.copyFileSync(srcPath, destPath);
      fs.utimesSync(destPath, srcStat.atime, srcStat.mtime);
      copied++;
    }
  }

  return copied;
}

console.log("Copying fonts to public/fonts/ ...");
console.log("  From:", SOURCE);
console.log("  To:  ", DEST);
const copied = copyDir(SOURCE, DEST);
console.log(`Done. Copied ${copied} updated file${copied === 1 ? "" : "s"}.`);
