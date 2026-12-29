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
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.lstatSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const htmlFiles = walk(DIST).filter(f => f.endsWith(".html"));
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const rel = "/" + path.relative(DIST, file).replace(/\\/g, "/");
  const isChef = rel.includes("/chef-intelligence/");

  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(`${rel}: missing title`);
  const tm = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (tm && tm[1].trim().length > 65) warnings.push(`${rel}: title ${tm[1].trim().length} chars`);
  if ((html.match(/<h1\b/gi) || []).length !== 1) errors.push(`${rel}: expected 1 h1`);
  if (!/<link\s+rel=["']canonical["']\s+href=["']https:\/\/antoniobishik\.com/i.test(html)) errors.push(`${rel}: bad canonical`);
  for (const l of ["en", "ar", "tr", "es", "x-default"]) {
    if (!new RegExp(`hreflang=["']${l}["']`, "i").test(html)) errors.push(`${rel}: missing hreflang ${l}`);
  }
  if (!/<script\s+type=["']application\/ld\+json["']>/i.test(html)) errors.push(`${rel}: missing JSON-LD`);
  for (const bad of ["images.unsplash.com", "chatbase.co", "cdn.tailwindcss.com", "font-awesome"]) {
    if (html.includes(bad)) errors.push(`${rel}: forbidden ${bad}`);
  }
  if (isChef && !CHEF_ENABLED && !/noindex,\s*nofollow/i.test(html)) errors.push(`${rel}: chef page missing noindex`);
  for (const img of html.match(/<img\b[^>]*>/gi) || []) {
    if (!/\balt=["'][^"']*["']/i.test(img) || !/\bwidth=["']\d+["']/i.test(img) || !/\bheight=["']\d+["']/i.test(img)) {
      errors.push(`${rel}: img missing alt/width/height`);
    }
  }
}

const smXml = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
const smUrls = [...smXml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1]);
if (!CHEF_ENABLED && smUrls.some(u => u.includes("/chef-intelligence/"))) errors.push("sitemap leaks /chef-intelligence/");
if (!fs.existsSync(path.join(DIST, "robots.txt"))) errors.push("missing robots.txt");

console.log(`HTML: ${htmlFiles.length} | Sitemap: ${smUrls.length} | Warnings: ${warnings.length} | Errors: ${errors.length}`);
warnings.forEach(w => console.log("WARN", w));
errors.forEach(e => console.log("ERR ", e));
if (errors.length) process.exit(1);
console.log("SEO CHECK PASSED");
