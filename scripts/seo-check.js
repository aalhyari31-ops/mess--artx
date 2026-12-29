const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SITE_CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site-config.json"), "utf8"));

const BASE_URL = SITE_CONFIG.brand.domain;
const CHEF_ENABLED = Boolean(SITE_CONFIG.features && SITE_CONFIG.features.chefIntelligenceEnabled);

const errors = [];
const warnings = [];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.lstatSync(full);
    if (stat.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const fail = (file, msg) => errors.push({ file, msg });
const warn = (file, msg) => warnings.push({ file, msg });

function validateHtml(file) {
  const html = fs.readFileSync(file, "utf8");
  const rel = "/" + path.relative(DIST, file).replace(/\\/g, "/");
  const isChefPage = rel.includes("/chef-intelligence/");

  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) fail(rel, "Missing html lang");
  if (!/<title>[^<]+<\/title>/i.test(html)) fail(rel, "Missing or empty <title>");

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (titleMatch && titleMatch[1].trim().length > 65) {
    warn(rel, `Title is ${titleMatch[1].trim().length} chars`);
  }

  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  if (!descMatch || !descMatch[1].trim()) fail(rel, "Missing meta description");
  else if (descMatch[1].trim().length > 170) warn(rel, `Meta desc is ${descMatch[1].trim().length} chars`);

  const canonMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  if (!canonMatch || !canonMatch[1].startsWith(BASE_URL)) fail(rel, "Invalid canonical");
  else if (canonMatch[1].replace(/^https?:\/\//, "").includes("//")) fail(rel, "Duplicate // in canonical");

  for (const lang of ["en", "ar", "tr", "es", "x-default"]) {
    if (!new RegExp(`hreflang=["']${lang}["']`, "i").test(html)) fail(rel, `Missing hreflang: ${lang}`);
  }

  const h1Count = (html.match(/<h1\b[^>]*>/gi) || []).length;
  if (h1Count !== 1) fail(rel, `Expected 1 <h1>, found ${h1Count}`);

  if (!/<script\s+type=["']application\/ld\+json["']>/i.test(html)) fail(rel, "Missing JSON-LD");

  // Guardrail checks: zero third-party branding, stock URLs, or legacy CDNs
  const forbidden = ["images.unsplash.com", "chatbase.co", "cdn.tailwindcss.com", "font-awesome", "cdnjs.cloudflare.com/ajax/libs/gsap"];
  for (const bad of forbidden) {
    if (html.includes(bad)) fail(rel, `Forbidden legacy reference: ${bad}`);
  }

  // Chef stealth/disabled verification
  if (isChefPage && !CHEF_ENABLED) {
    if (!/<meta\s+name=["']robots["']\s+content=["']noindex,\s*nofollow["']/i.test(html)) {
      fail(rel, "Disabled Chef Intelligence page must have noindex, nofollow");
    }
  } else if (/noindex/i.test(html)) {
    warn(rel, "Unexpected noindex on public page");
  }

  // Image attributes: alt, width, height required for CLS = 0
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  for (const img of imgs) {
    if (!/\balt=["'][^"']*["']/i.test(img)) fail(rel, "Image missing alt");
    if (!/\bwidth=["']\d+["']/i.test(img)) fail(rel, "Image missing explicit width");
    if (!/\bheight=["']\d+["']/i.test(img)) fail(rel, "Image missing explicit height");
  }
}

function validateSitemap() {
  const smPath = path.join(DIST, "sitemap.xml");
  if (!fs.existsSync(smPath)) return fail("sitemap.xml", "Missing sitemap.xml");
  const xml = fs.readFileSync(smPath, "utf8");
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1]);
  if (urls.length === 0) fail("sitemap.xml", "Empty sitemap");
  if (new Set(urls).size !== urls.length) fail("sitemap.xml", "Duplicate URLs in sitemap");
  if (!CHEF_ENABLED && urls.some(u => u.includes("/chef-intelligence/"))) {
    fail("sitemap.xml", "Disabled /chef-intelligence/ leaked into sitemap.xml");
  }
  console.log(`Sitemap URLs: ${urls.length}`);
}

function validateRobots() {
  const rPath = path.join(DIST, "robots.txt");
  if (!fs.existsSync(rPath)) return fail("robots.txt", "Missing robots.txt");
  const robots = fs.readFileSync(rPath, "utf8");
  if (!robots.includes(`${BASE_URL}/sitemap.xml`)) warn("robots.txt", "Missing Sitemap directive");
}

function main() {
  if (!fs.existsSync(DIST)) {
    console.error("dist directory missing. Run build first.");
    process.exit(1);
  }
  const htmlFiles = walk(DIST).filter(f => f.endsWith(".html"));
  console.log(`HTML pages checked: ${htmlFiles.length}`);
  htmlFiles.forEach(validateHtml);
  validateSitemap();
  validateRobots();

  console.log(`Warnings: ${warnings.length}`);
  warnings.forEach(w => console.log(`  WARN ${w.file}: ${w.msg}`));
  console.log(`Errors: ${errors.length}`);
  errors.forEach(e => console.log(`  ERR  ${e.file}: ${e.msg}`));

  if (errors.length > 0) process.exit(1);
  console.log("SEO & QUALITY CHECK PASSED");
}

main();
