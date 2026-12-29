const fs = require("fs");
const path = require("path");
const { compile } = require("tailwindcss");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SRC = path.join(ROOT, "src");
const SCRIPTS = path.join(ROOT, "scripts");

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.lstatSync(full);
    if (stat.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function collectCandidates() {
  const set = new Set();
  const files = [
    ...walk(SCRIPTS),
    ...walk(path.join(SRC, "assets", "js")),
    ...walk(DIST).filter(f => f.endsWith(".html"))
  ].filter(f => /\.(html|js)$/i.test(f));

  const classAttrRegex = /class(?:Name)?\s*=\s*["'`]([^"'`]+)["'`]/g;
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    let m;
    while ((m = classAttrRegex.exec(text))) {
      m[1]
        .split(/\s+/)
        .filter(tok => tok && !tok.includes("${") && !tok.includes("<"))
        .forEach(tok => set.add(tok));
    }
  }
  return [...set];
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

async function buildTailwind() {
  const preflight = fs.readFileSync(require.resolve("tailwindcss/preflight.css"), "utf8");
  const theme = fs.readFileSync(require.resolve("tailwindcss/theme.css"), "utf8");

  const input = `
${theme}
@tailwind utilities;
@theme {
  --color-background: #060606;
  --color-basalt: #0E0E11;
  --color-limestone: #F3F1EC;
  --color-foreground: #F3F1EC;
  --color-primary: #C8A96E;
}
`;
  const compiler = await compile(input);
  const utilityCss = compiler.build(collectCandidates());

  const cssDir = path.join(DIST, "assets", "css");
  fs.mkdirSync(cssDir, { recursive: true });
  fs.writeFileSync(
    path.join(cssDir, "tailwind.css"),
    minifyCss(`${preflight}\n${theme}\n${utilityCss}`),
    "utf8"
  );

  const stylePath = path.join(cssDir, "style.css");
  if (fs.existsSync(stylePath)) {
    fs.writeFileSync(stylePath, minifyCss(fs.readFileSync(stylePath, "utf8")), "utf8");
  }
}

async function main() {
  await buildTailwind();
  require("./generate-sitemap.js");
  console.log("Tailwind compiled, CSS minified, sitemap & robots updated.");
}

main().catch(err => {
  console.error("Performance post-build failed:", err);
  process.exit(1);
});
