const fs = require("fs");
const path = require("path");

const SOURCE = path.join(__dirname, "..", "..", "fonts");
const DEST = path.join(__dirname, "..", "public", "fonts");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.log("  Source fonts directory not found:", src);
    return;
  }

  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true });
  }
  fs.mkdirSync(dest, { recursive: true });

  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log("Copying fonts to public/fonts/ ...");
console.log("  From:", SOURCE);
console.log("  To:  ", DEST);
copyDir(SOURCE, DEST);
console.log("Done.");
