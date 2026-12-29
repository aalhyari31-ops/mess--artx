const fs = require("fs");
const path = require("path");

const DIST = path.join(__dirname, "..", "dist");
const cssPath = path.join(DIST, "assets", "css", "style.css");

if (fs.existsSync(cssPath)) {
  const min = fs.readFileSync(cssPath, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
  fs.writeFileSync(cssPath, min, "utf8");
  console.log(`Minified dist/assets/css/style.css (${Math.round(min.length / 1024)}KB)`);
}
console.log("Post-build optimization complete.");
