const fs = require("fs");
const path = require("path");

const CACHE_VER = "20261230-3";
const ROOT_DIR = path.join(__dirname, "..");
const ASSETS_DIR = path.join(ROOT_DIR, "src", "assets");
const PUBLIC_DIR = path.join(ROOT_DIR, "src", "public");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const SITE_CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "data", "site-config.json"), "utf8"));
const PROJECTS = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "data", "projects.json"), "utf8"));
const LOCATIONS = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "data", "locations.json"), "utf8"));
const TRANSLATIONS = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "data", "translations.json"), "utf8"));
const FAQ = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "data", "faq.json"), "utf8"));

const BASE_URL = SITE_CONFIG.brand.domain;
const LANGUAGES = ["en", "ar", "tr", "es"];
const LANGUAGE_META = {
  en: { htmlLang: "en", dir: "ltr", locale: "en_US", label: "English", code: "EN" },
  ar: { htmlLang: "ar", dir: "rtl", locale: "ar_AR", label: "العربية", code: "AR" },
  tr: { htmlLang: "tr", dir: "ltr", locale: "tr_TR", label: "Türkçe", code: "TR" },
  es: { htmlLang: "es", dir: "ltr", locale: "es_ES", label: "Español", code: "ES" }
};

const FEATURES = SITE_CONFIG.features || {};
const CHEF_ENABLED = Boolean(FEATURES.chefIntelligenceEnabled);
const CHEF_STEALTH = FEATURES.chefIntelligenceStealthMode !== false;

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Amiri:wght@400;700&family=Cairo:wght@400;500;600;700&display=swap";

function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); }
function cleanDist() {
  if (fs.existsSync(DIST_DIR)) fs.rmSync(DIST_DIR, { recursive: true, force: true });
  ensureDir(DIST_DIR);
}
function copyFolderSync(from, to) {
  if (!fs.existsSync(from)) return;
  ensureDir(to);
  for (const item of fs.readdirSync(from)) {
    const src = path.join(from, item);
    const dst = path.join(to, item);
    const stat = fs.lstatSync(src);
    if (stat.isDirectory()) copyFolderSync(src, dst);
    else if (stat.size > 0) fs.copyFileSync(src, dst);
  }
}
function esc(v = "") {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
function cleanPath(v = "") { return String(v).replace(/^\/+/, "").replace(/\/+$/, "").replace(/\/+/g, "/"); }
function localizedPath(lang, pathname = "") {
  const c = cleanPath(pathname);
  if (!c) return lang === "en" ? "/" : `/${lang}/`;
  return lang === "en" ? `/${c}/` : `/${lang}/${c}/`;
}
function localizedUrl(lang, pathname = "") { return `${BASE_URL}${localizedPath(lang, pathname)}`; }
function replaceTokens(txt, tokens) {
  let out = String(txt || "");
  for (const [k, v] of Object.entries(tokens)) out = out.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"), v);
  return out;
}

const ICONS = {
  brand: `<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1" y="1" width="30" height="30" stroke="#C8A96E" stroke-opacity="0.55" stroke-width="1"/><path d="M8.5 23.5L16 8.5l7.5 15" stroke="#C8A96E" stroke-width="1.4"/><line x1="11.2" y1="18.2" x2="20.8" y2="18.2" stroke="#C8A96E" stroke-width="1"/></svg>`,
  globe: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.15"/><path d="M1.75 8h12.5M8 1.75c2.2 2 2.2 10.5 0 12.5M8 1.75c-2.2 2-2.2 10.5 0 12.5" stroke="currentColor" stroke-width="1.1"/></svg>`,
  down: `<svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" stroke-width="1.3"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 8h18M3 16h18" stroke="currentColor" stroke-width="1.4"/></svg>`,
  close: `<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="1.4"/></svg>`,
  lr: `<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.5 5.5L3 10l4.5 4.5M12.5 5.5L17 10l-4.5 4.5" stroke="currentColor" stroke-width="1.4"/></svg>`,
  arrow: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.3"/></svg>`,
  wa: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.79 13.5L3 21l4.65-1.22A9 9 0 1 0 12 3z" stroke="currentColor" stroke-width="1.4"/><path d="M9.2 8.7c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .5.3l.7 1.6c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3-.1.5.4.8 1.4 1.8 2.4 2.2.2.1.4 0 .5-.1l.6-.6c.2-.2.3-.2.6-.1l1.5.7c.2.1.4.2.4.4 0 .3-.2 1-.6 1.4-.4.4-1.2.6-2 .4-1.2-.3-2.9-1.2-4.3-2.6-1.4-1.4-2.1-2.9-2.2-3.9-.1-.6.2-1.1.4-1.4z" fill="currentColor"/></svg>`
};

function getNavItems(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const items = [
    { key: "home", label: t.nav_home, path: "" },
    { key: "about", label: t.nav_about, path: "about" },
    { key: "architecture", label: t.nav_architecture, path: "architecture" },
    { key: "rendering", label: t.nav_rendering, path: "rendering" },
    { key: "web-development", label: t.nav_web, path: "web-development" }
  ];
  if (CHEF_ENABLED) items.push({ key: "chef-intelligence", label: t.nav_chef, path: "chef-intelligence" });
  return items;
}

function buildSchemas({ url, title, description, lang, pathname, city, country, locationDescription }) {
  const b = SITE_CONFIG.brand;
  const graph = [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: b.fullName,
      url: BASE_URL,
      logo: `${BASE_URL}${b.logo}`,
      email: b.email,
      telephone: b.phone,
      sameAs: [b.instagram],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: b.phone,
        email: b.email,
        contactType: "customer service",
        areaServed: "Worldwide",
        availableLanguage: ["English", "Arabic", "Turkish", "Spanish"]
      }
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: LANGUAGE_META[lang].htmlLang,
      isPartOf: { "@id": `${BASE_URL}/#website` },
      about: { "@id": `${BASE_URL}/#organization` }
    }
  ];
  if (!pathname) {
    graph.push({ "@type": "WebSite", "@id": `${BASE_URL}/#website`, url: BASE_URL, name: b.fullName, publisher: { "@id": `${BASE_URL}/#organization` } });
  }
  if (city && country) {
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: `${b.fullName} — ${city}`,
      description: locationDescription,
      provider: { "@id": `${BASE_URL}/#organization` },
      areaServed: { "@type": "City", name: city, containedInPlace: { "@type": "Country", name: country } }
    });
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: FAQ.map(item => ({
        "@type": "Question",
        name: replaceTokens(item.question, { CITY: city, COUNTRY: country }),
        acceptedAnswer: { "@type": "Answer", text: replaceTokens(item.answer, { CITY: city, COUNTRY: country }) }
      }))
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

function renderDocument({
  lang, pathname, activeNav, title, description, keywords = "",
  robots = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  bodyHtml, includeSplash = false, include3D = false,
  city = null, country = null, locationDescription = ""
}) {
  const meta = LANGUAGE_META[lang];
  const t = SITE_CONFIG.i18n[lang];
  const b = SITE_CONFIG.brand;
  const audioCfg = SITE_CONFIG.audio || {};
  const audioTrack = audioCfg.primaryTrack || "/assets/sound/mafia-song.mp3";
  const canonicalUrl = localizedUrl(lang, pathname);
  const navItems = getNavItems(lang);

  const hreflang = LANGUAGES.map(
    l => `<link rel="alternate" hreflang="${LANGUAGE_META[l].htmlLang}" href="${esc(localizedUrl(l, pathname))}" />`
  ).concat(`<link rel="alternate" hreflang="x-default" href="${esc(localizedUrl("en", pathname))}" />`).join("\n  ");

  const eqBars = `<span class="eq-bars" aria-hidden="true"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></span>`;

  const splashHtml = includeSplash
    ? `
  <div id="cinematic-master-container">
    <div id="ui-overlay">
      <span class="brand-subtitle">${esc(b.name)}</span>
      <div class="brand-title">${esc(b.mark)}</div>
      <p class="brand-tagline">${esc(t.hero_eyebrow)}</p>
      <button type="button" class="magnetic-btn" id="trigger-btn">Explore</button>
    </div>
  </div>
  <div class="transition-door door-right" aria-hidden="true"></div>
  <div class="transition-door door-left" aria-hidden="true"></div>`
    : "";

  const projectsPayload = JSON.stringify(
    PROJECTS.map(p => ({ id: p.id, plate: p.plate, image: p.image, avif: p.avif, width: p.width, height: p.height, coordinates: p.coordinates, year: p.year, ...p[lang] }))
  );
  const servicesPayload = JSON.stringify(
    SITE_CONFIG.services.map(s => ({ id: s.id, index: s.index, image: s.image, avif: s.avif, width: s.width, height: s.height, ...s[lang] }))
  );

  const threeScripts = include3D
    ? `\n  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>\n  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js" defer></script>`
    : "";

  return `<!DOCTYPE html>
<html lang="${meta.htmlLang}" dir="${meta.dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${keywords ? `<meta name="keywords" content="${esc(keywords)}" />` : ""}
  <meta name="author" content="${esc(b.fullName)}" />
  <meta name="theme-color" content="#060606" />
  <meta name="robots" content="${esc(robots)}" />
  <link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  ${hreflang}

  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(`${BASE_URL}${b.ogImage}`)}" />
  <meta property="og:locale" content="${meta.locale}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(`${BASE_URL}${b.ogImage}`)}" />

  <script>try{if(sessionStorage.getItem('archex_entered')==='1'){document.documentElement.classList.add('archex-entered');}}catch(e){}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" crossorigin />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="${GOOGLE_FONTS_URL}" media="print" onload="this.media='all'" />
  <noscript><link rel="stylesheet" href="${GOOGLE_FONTS_URL}" /></noscript>
  <link rel="stylesheet" href="/assets/css/style.css?v=${CACHE_VER}" />

  <script type="application/ld+json">
${JSON.stringify(buildSchemas({ url: canonicalUrl, title, description, lang, pathname, city, country, locationDescription }), null, 2)}
  </script>
</head>
<body>
  <a href="#main-content" class="skip-link">${esc(t.skip_link)}</a>
  <div id="scroll-progress-bar" class="scroll-progress-bar" aria-hidden="true"></div>
  ${splashHtml}

  <header id="navbar">
    <div class="archex-wrap archex-nav-inner">
      <a href="${esc(localizedPath(lang, ""))}" class="archex-brand" aria-label="${esc(b.fullName)}">
        ${ICONS.brand}
        <span class="archex-brand-text">
          <span class="archex-brand-top">${esc(b.name)}</span>
          <span class="archex-brand-mark">${esc(b.mark)}</span>
        </span>
      </a>

      <nav class="archex-nav-links" aria-label="Primary">
        ${navItems.map(i => `<a href="${esc(localizedPath(lang, i.path))}" class="archex-nav-link ${activeNav === i.key ? "is-active" : ""}">${esc(i.label)}</a>`).join("\n        ")}
      </nav>

      <div class="archex-nav-actions">
        <button type="button" id="sound-toggle-btn" class="sound-eq-btn" data-sound-toggle aria-pressed="false" aria-label="${esc(t.sound_play)}" data-label-play="${esc(t.sound_play)}" data-label-mute="${esc(t.sound_mute)}">${eqBars}</button>

        <div class="lang-selector">
          <button type="button" class="lang-toggle-btn" aria-haspopup="true" aria-expanded="false" aria-label="Select language">
            ${ICONS.globe}<span>${meta.code}</span>${ICONS.down}
          </button>
          <ul class="lang-dropdown" role="menu">
            ${LANGUAGES.map(l => `<li><a href="${esc(localizedPath(l, pathname))}" ${l === lang ? 'aria-current="page"' : ""}><span>${esc(LANGUAGE_META[l].label)}</span><span class="font-mono-spec">${LANGUAGE_META[l].code}</span></a></li>`).join("")}
          </ul>
        </div>

        <a href="${esc(localizedPath(lang, "contact"))}" class="archex-nav-cta">${esc(t.nav_contact)}</a>

        <button type="button" id="mobile-menu-btn" aria-label="Open menu" aria-controls="mobile-menu" aria-expanded="false">${ICONS.menu}</button>
      </div>
    </div>
  </header>

  <div id="mobile-menu" aria-hidden="true">
    <nav aria-label="Mobile">
      ${navItems.map((i, idx) => `<a href="${esc(localizedPath(lang, i.path))}" class="mobile-link"><span>${esc(i.label)}</span><span class="font-mono-spec is-numeric" style="font-size:11px;color:#C8A96E;">0${idx + 1}</span></a>`).join("\n      ")}
      <a href="${esc(localizedPath(lang, "contact"))}" class="mobile-link"><span>${esc(t.nav_contact)}</span><span style="color:#C8A96E;">→</span></a>
    </nav>
    <div>
      <p class="archex-datum">${esc(b.coordinates)} · ${esc(b.edition)}</p>
      <div class="mobile-lang-row">
        ${LANGUAGES.map(l => `<a href="${esc(localizedPath(l, pathname))}" class="${l === lang ? "is-current" : ""}">${LANGUAGE_META[l].code}</a>`).join("")}
      </div>
    </div>
  </div>

  <main id="main-content">
    ${bodyHtml}
  </main>

  <footer class="archex-footer">
    <div class="archex-wrap">
      <div class="archex-footer-grid">
        <div>
          <div class="archex-brand" style="margin-bottom:1rem;">
            ${ICONS.brand}
            <span class="archex-brand-mark" style="font-size:24px;">${esc(b.mark)}</span>
          </div>
          <p style="color:#A6A39B;font-size:0.9rem;max-width:380px;margin:0 0 1rem;">${esc(t.footer_statement)}</p>
          <p class="archex-datum" style="margin:0;">${esc(b.coordinates)} · ${esc(b.scale)} · ${esc(b.edition)}</p>
        </div>
        <div>
          <h2 class="font-mono-spec" style="font-size:11px;color:#C8A96E;margin:0 0 0.85rem;">${esc(t.footer_nav_title)}</h2>
          <ul style="list-style:none;padding:0;margin:0;display:grid;gap:0.5rem;">
            ${navItems.map(i => `<li><a href="${esc(localizedPath(lang, i.path))}" style="text-decoration:none;color:#A6A39B;font-size:0.9rem;">${esc(i.label)}</a></li>`).join("")}
            <li><a href="${esc(localizedPath(lang, "contact"))}" style="text-decoration:none;color:#A6A39B;font-size:0.9rem;">${esc(t.nav_contact)}</a></li>
          </ul>
        </div>
        <div>
          <h2 class="font-mono-spec" style="font-size:11px;color:#C8A96E;margin:0 0 0.85rem;">${esc(t.footer_contact_title)}</h2>
          <p style="margin:0 0 0.45rem;font-size:0.92rem;"><a href="mailto:${esc(b.email)}" style="text-decoration:none;color:#F3F1EC;">${esc(b.email)}</a></p>
          <p style="margin:0 0 0.45rem;"><a href="tel:${esc(b.phone)}" class="font-mono-spec is-numeric" style="text-decoration:none;color:#A6A39B;font-size:12px;">${esc(b.phoneDisplay)}</a></p>
          <p style="margin:0 0 1.25rem;font-size:0.88rem;"><a href="${esc(b.instagram)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:#A6A39B;">Instagram · @antoniobishik</a></p>
          <p class="archex-datum" style="margin:0;">${esc(t.footer_regions)}</p>
        </div>
      </div>
      <div class="archex-footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(b.fullName)}. ${esc(t.footer_rights)}</span>
        <span class="archex-datum">${esc(b.elevation)} · ${meta.code}</span>
      </div>
    </div>
  </footer>

  <a href="${esc(b.whatsapp)}" target="_blank" rel="noopener noreferrer" class="floating-whatsapp" aria-label="${esc(t.wa_label)}">${ICONS.wa}</a>

  <!-- Scoped Lightbox (STRICTLY hidden by default) -->
  <div id="arch-lightbox" class="archex-lb" role="dialog" aria-modal="true" aria-labelledby="lb-title" hidden>
    <div class="archex-lb-panel">
      <div class="archex-lb-head">
        <span id="lb-plate" class="font-mono-spec is-numeric" style="font-size:11px;color:#C8A96E;"></span>
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <span id="lb-coords" class="archex-datum"></span>
          <button type="button" id="lb-close" class="archex-lb-close" aria-label="${esc(t.dossier_close)}">${ICONS.close}</button>
        </div>
      </div>
      <div class="archex-lb-grid">
        <div class="archex-lb-media">
          <picture style="width:100%;">
            <source id="lb-avif" srcset="" type="image/avif" />
            <img id="lb-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" width="1600" height="1000" style="width:100%;height:auto;" />
          </picture>
        </div>
        <div class="archex-lb-content">
          <div>
            <p id="lb-subtitle" class="font-mono-spec" style="font-size:10px;color:#C8A96E;margin:0 0 0.45rem;"></p>
            <h3 id="lb-title" class="font-heading" style="font-size:1.9rem;margin:0 0 0.75rem;color:#F3F1EC;"></h3>
            <p id="lb-summary" style="font-size:0.9rem;color:#A6A39B;margin:0 0 1rem;"></p>
            <div class="archex-dossier-grid">
              <div><span class="dossier-label">${esc(t.dossier_typology)}</span><span id="lb-typology" class="dossier-val"></span></div>
              <div><span class="dossier-label">${esc(t.dossier_scale)}</span><span id="lb-scale" class="dossier-val is-numeric"></span></div>
              <div><span class="dossier-label">${esc(t.dossier_location)}</span><span id="lb-location" class="dossier-val"></span></div>
              <div><span class="dossier-label">${esc(t.dossier_scope)}</span><span id="lb-scope" class="dossier-val"></span></div>
            </div>
            <div style="margin-top:0.9rem;">
              <span class="dossier-label">${esc(t.dossier_deliverables)}</span>
              <p id="lb-deliverables" style="margin:0;font-size:0.86rem;color:#F3F1EC;"></p>
            </div>
          </div>
          <div class="archex-lb-nav">
            <button type="button" id="lb-prev" class="archex-btn archex-btn-ghost" style="padding:0.6rem 1rem;font-size:10px;">${esc(t.dossier_prev)}</button>
            <button type="button" id="lb-next" class="archex-btn archex-btn-ghost" style="padding:0.6rem 1rem;font-size:10px;">${esc(t.dossier_next)}</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Scoped Service Dossier Modal (STRICTLY hidden by default) -->
  <div id="service-modal" class="archex-lb" role="dialog" aria-modal="true" aria-labelledby="sm-title" hidden>
    <div class="archex-lb-panel" style="max-width:740px;">
      <div class="archex-lb-head">
        <span id="sm-index" class="font-mono-spec is-numeric" style="font-size:11px;color:#C8A96E;"></span>
        <button type="button" id="sm-close" class="archex-lb-close" aria-label="${esc(t.dossier_close)}">${ICONS.close}</button>
      </div>
      <div style="background:#060606;border-bottom:1px solid rgba(255,255,255,0.08);">
        <img id="sm-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" width="1600" height="1000" style="width:100%;max-height:280px;object-fit:cover;" />
      </div>
      <div style="padding:1.75rem;">
        <h3 id="sm-title" class="font-heading" style="font-size:2rem;margin:0 0 0.75rem;color:#F3F1EC;"></h3>
        <p id="sm-dossier" style="color:#A6A39B;font-size:0.95rem;margin:0 0 1.25rem;"></p>
        <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:1rem;margin-bottom:1.5rem;">
          <span class="dossier-label">${esc(t.dossier_deliverables)}</span>
          <p id="sm-deliverables" style="margin:0;color:#F3F1EC;font-size:0.9rem;"></p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
          <a id="sm-wa" href="${esc(b.whatsapp)}" data-wa-base="${esc(b.whatsapp)}" target="_blank" rel="noopener noreferrer" class="archex-btn archex-btn-gold">${esc(t.modal_cta)}</a>
          <a href="${esc(localizedPath(lang, "contact"))}" class="archex-btn archex-btn-ghost">${esc(t.modal_contact)}</a>
        </div>
      </div>
    </div>
  </div>

  <audio id="mafia-audio" loop preload="none"><source src="${esc(audioTrack)}" type="audio/mpeg" /></audio>
  <script id="archex-projects-data" type="application/json">${projectsPayload}</script>
  <script id="archex-services-data" type="application/json">${servicesPayload}</script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>${threeScripts}
  <script src="/assets/js/main.js?v=${CACHE_VER}" defer></script>
</body>
</html>`;
}

function renderBlueprintBand(lang) {
  const bp = SITE_CONFIG.blueprintPlate;
  const c = bp[lang];
  return `
  <section id="blueprint-plate" class="archex-section">
    <div class="archex-wrap">
      <div class="archex-bp-shell" data-reveal>
        <div class="archex-section-head" style="margin-bottom:1.75rem;">
          <div>
            <span class="archex-eyebrow">${esc(c.eyebrow)}</span>
            <h2 class="archex-h2">${esc(c.title)}</h2>
          </div>
          <p class="archex-lead">${esc(c.desc)}</p>
        </div>
        <div class="archex-bp-meta">
          <span class="archex-datum">${esc(SITE_CONFIG.brand.scale)} · ${esc(SITE_CONFIG.brand.elevation)}</span>
          <span class="archex-datum">${esc(c.hint)}</span>
        </div>
        <div class="archex-bp-stage" data-blueprint-slider>
          <div class="archex-bp-layer">
            <picture>
              <source srcset="${esc(bp.afterAvif)}" type="image/avif" />
              <img src="${esc(bp.afterImage)}" alt="${esc(c.afterLabel)}" width="${bp.width}" height="${bp.height}" loading="eager" decoding="async" />
            </picture>
          </div>
          <div class="archex-bp-layer archex-bp-before">
            <picture>
              <source srcset="${esc(bp.beforeAvif)}" type="image/avif" />
              <img src="${esc(bp.beforeImage)}" alt="${esc(c.beforeLabel)}" width="${bp.width}" height="${bp.height}" loading="eager" decoding="async" />
            </picture>
          </div>
          <span class="archex-bp-badge archex-bp-badge-start">${esc(c.beforeLabel)}</span>
          <span class="archex-bp-badge archex-bp-badge-end">${esc(c.afterLabel)} · <span data-blueprint-readout>50%</span></span>
          <div class="archex-bp-divider">
            <button type="button" class="archex-bp-handle" data-blueprint-handle role="slider" aria-label="${esc(c.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${ICONS.lr}</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function renderServicesBand(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const cards = SITE_CONFIG.services.map(s => {
    const info = s[lang];
    const body = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="srv-index is-numeric">${esc(s.index)} / 08</span>
          <span style="color:#C8A96E;">${ICONS.arrow}</span>
        </div>
        <h3 class="srv-title">${esc(info.title)}</h3>
        <p class="srv-desc">${esc(info.summary)}</p>
      </div>
      <div class="srv-foot"><span>${esc(info.deliverables.split(" · ")[0])}</span><span>→</span></div>`;
    return s.route
      ? `<a href="${esc(localizedPath(lang, s.route))}" class="glass-panel" data-reveal>${body}</a>`
      : `<button type="button" data-service-modal="${s.id}" class="glass-panel" data-reveal>${body}</button>`;
  }).join("\n        ");

  return `
  <section id="services" class="archex-section archex-section-basalt">
    <div class="archex-wrap">
      <div class="archex-section-head" data-reveal>
        <div>
          <span class="archex-eyebrow">${esc(t.services_eyebrow)}</span>
          <h2 class="archex-h2">${esc(t.services_title)}</h2>
        </div>
        <p class="archex-lead">${esc(t.services_hint)}</p>
      </div>
      <div class="archex-services-grid">
        ${cards}
      </div>
    </div>
  </section>`;
}

function renderPortfolioBand(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const spans = ["archex-span-7", "archex-span-5", "archex-span-5", "archex-span-7", "archex-span-6", "archex-span-6"];
  const cards = PROJECTS.map((p, idx) => {
    const info = p[lang];
    const light = p.surface === "limestone" ? "is-limestone" : "";
    return `
      <button type="button" data-project-index="${idx}" class="archex-proj-card ${light} ${spans[idx % spans.length]}" data-reveal>
        <div class="archex-proj-media">
          <picture>
            <source srcset="${esc(p.avif)}" type="image/avif" />
            <img src="${esc(p.image)}" alt="${esc(info.title)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async" />
          </picture>
        </div>
        <div class="archex-proj-body">
          <div>
            <div class="archex-proj-top">
              <span class="font-mono-spec is-numeric" style="font-size:10px;color:${light ? "#6E5830" : "#C8A96E"};">${esc(p.plate)}</span>
              <span class="archex-datum" style="color:${light ? "#4A4741" : "#A6A39B"};">${esc(p.coordinates)}</span>
            </div>
            <h3 class="archex-proj-title">${esc(info.title)}</h3>
            <p class="archex-proj-sub">${esc(info.subtitle)}</p>
          </div>
          <div class="archex-proj-foot">
            <span>${esc(info.scale)}</span>
            <span style="display:inline-flex;align-items:center;gap:6px;">${esc(t.portfolio_open)} ${ICONS.arrow}</span>
          </div>
        </div>
      </button>`;
  }).join("\n      ");

  return `
  <section id="portfolio" class="archex-section">
    <div class="archex-wrap">
      <div class="archex-section-head" data-reveal>
        <div>
          <span class="archex-eyebrow">${esc(t.portfolio_eyebrow)}</span>
          <h2 class="archex-h2">${esc(t.portfolio_title)}</h2>
        </div>
        <p class="archex-lead">${esc(t.portfolio_hint)}</p>
      </div>
      <div class="archex-portfolio-grid">
        ${cards}
      </div>
    </div>
  </section>`;
}

function renderPhilosophyBand(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const plate = SITE_CONFIG.monographPlates.axonometric;
  return `
  <section class="archex-section archex-section-limestone">
    <div class="archex-wrap">
      <div class="archex-split" data-reveal>
        <div class="archex-col-6">
          <span class="archex-eyebrow" style="color:#6E5830;">${esc(t.mono_eyebrow)}</span>
          <h2 class="archex-h2" style="margin-bottom:1.25rem;">${esc(t.mono_title)}</h2>
          <p style="font-size:1.08rem;color:#111113;margin:0 0 1rem;line-height:1.55;">${esc(t.mono_lead)}</p>
          <p style="font-size:0.94rem;color:#4A4741;margin:0;">${esc(t.mono_body)}</p>
          <div class="archex-stats">
            ${t.mono_stats.map(s => `<div class="archex-stat"><div class="archex-stat-num">${esc(s.value)}</div><div class="archex-stat-label">${esc(s.label)}</div></div>`).join("")}
          </div>
        </div>
        <div class="archex-col-6">
          <div style="border:1px solid rgba(17,17,19,0.16);overflow:hidden;">
            <picture>
              <source srcset="${esc(plate.avif)}" type="image/avif" />
              <img src="${esc(plate.image)}" alt="${esc(t.mono_caption_1)}" width="${plate.width}" height="${plate.height}" loading="lazy" decoding="async" style="width:100%;height:auto;" />
            </picture>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function renderMethodologyBand(lang) {
  const t = SITE_CONFIG.i18n[lang];
  return `
  <section id="process" class="archex-section archex-section-basalt">
    <div class="archex-wrap">
      <div class="archex-section-head" data-reveal>
        <div>
          <span class="archex-eyebrow">${esc(t.process_eyebrow)}</span>
          <h2 class="archex-h2">${esc(t.process_title)}</h2>
        </div>
      </div>
      ${SITE_CONFIG.methodology.map(m => {
        const info = m[lang];
        return `
      <article class="archex-step archex-split" data-reveal>
        <div class="archex-col-5">
          <div class="archex-frame">
            <picture>
              <source srcset="${esc(m.avif)}" type="image/avif" />
              <img src="${esc(m.image)}" alt="${esc(info.title)}" width="${m.width}" height="${m.height}" loading="lazy" decoding="async" style="width:100%;height:auto;" />
            </picture>
          </div>
        </div>
        <div class="archex-col-7">
          <div style="display:flex;align-items:center;gap:0.85rem;margin-bottom:0.85rem;">
            <span class="font-mono-spec is-numeric" style="font-size:11px;color:#C8A96E;">${esc(m.index)}</span>
            <span class="archex-datum">${esc(m.spec)}</span>
          </div>
          <h3 class="font-heading" style="font-size:clamp(1.75rem,3vw,2.4rem);margin:0 0 0.75rem;color:#F3F1EC;">${esc(info.title)}</h3>
          <p style="margin:0;color:#A6A39B;max-width:540px;">${esc(info.desc)}</p>
        </div>
      </article>`;
      }).join("")}
    </div>
  </section>`;
}

function renderLocationBand({ lang, city, country, description }) {
  const lt = TRANSLATIONS[lang];
  const t = SITE_CONFIG.i18n[lang];
  return `
  <section id="global-location-seo" class="archex-section">
    <div class="archex-wrap">
      <div class="archex-split" style="align-items:start;">
        <div class="archex-col-6">
          <span class="archex-eyebrow">${esc(country)} · ${esc(city)}</span>
          <h2 class="archex-h2" style="margin-bottom:1.25rem;">${esc(replaceTokens(lt.location_heading, { CITY: city, COUNTRY: country }))}</h2>
          <p style="color:#A6A39B;margin:0 0 1.75rem;font-size:1rem;">${esc(description)}</p>
          <a href="${esc(localizedPath(lang, "contact"))}" class="archex-btn archex-btn-gold">${esc(lt.cta)} ${ICONS.arrow}</a>
        </div>
        <div class="archex-col-6 archex-faq">
          <h3 class="font-mono-spec" style="font-size:11px;color:#C8A96E;margin:0 0 0.5rem;">${esc(t.faq_title)}</h3>
          ${FAQ.map(item => `<details><summary><span>${esc(replaceTokens(item.question, { CITY: city, COUNTRY: country }))}</span><span style="color:#C8A96E;">+</span></summary><p>${esc(replaceTokens(item.answer, { CITY: city, COUNTRY: country }))}</p></details>`).join("")}
        </div>
      </div>
    </div>
  </section>`;
}

function buildHomeBody(lang, locationHtml = "") {
  const t = SITE_CONFIG.i18n[lang];
  const b = SITE_CONFIG.brand;
  return `
  <section id="hero">
    <div id="scene-container" aria-hidden="true"></div>
    <div class="hero-overlay" aria-hidden="true"></div>

    <div class="archex-wrap hero-top-meta">
      <span class="archex-datum">${esc(b.coordinates)}</span>
      <span class="archex-datum">${esc(b.scale)} · ${esc(b.elevation)}</span>
      <span class="archex-datum">${esc(b.edition)}</span>
    </div>

    <div class="archex-wrap hero-copy">
      <span class="archex-eyebrow" style="justify-content:center;">${esc(t.hero_eyebrow)}</span>
      <h1 class="hero-title">
        <span>${esc(t.hero_title_1)}</span>
        <span class="hero-title-accent">${esc(t.hero_title_2)}</span>
      </h1>
      <p class="hero-desc">${esc(t.hero_desc)}</p>
      <div class="hero-cta-row">
        <a href="#portfolio" class="archex-btn archex-btn-gold">${esc(t.hero_cta_primary)} ${ICONS.arrow}</a>
        <a href="${esc(localizedPath(lang, "contact"))}" class="archex-btn archex-btn-ghost">${esc(t.hero_cta_secondary)}</a>
      </div>
    </div>

    <div class="archex-wrap hero-dock-wrap">
      <div id="threejs-controls" role="region" aria-label="3D viewport controls">
        <div class="hud-group">
          <label class="hud-control">
            <input type="checkbox" id="lightToggle" class="sr-only hud-checkbox" checked />
            <span class="hud-switch" aria-hidden="true"><span class="hud-switch-dot"></span></span>
            <span class="hud-label">${esc(t.hud_lights)}</span>
          </label>
          <span class="hud-sep" aria-hidden="true"></span>
          <label class="hud-control">
            <input type="checkbox" id="wireframeToggle" class="sr-only hud-checkbox" />
            <span class="hud-switch" aria-hidden="true"><span class="hud-switch-dot"></span></span>
            <span class="hud-label">${esc(t.hud_wireframe)}</span>
          </label>
          <span class="hud-sep" aria-hidden="true"></span>
          <label class="hud-control">
            <span class="hud-label">${esc(t.hud_intensity)}</span>
            <input type="range" id="lightIntensity" class="hud-slider" min="0" max="100" value="78" aria-label="${esc(t.hud_intensity)}" />
          </label>
        </div>
        <div class="hud-telemetry">
          <span id="hud-status-dot" class="hud-dot" aria-hidden="true"></span>
          <span id="hud-mode">${esc(t.hud_mode_solid)}</span>
          <span style="opacity:0.3;">|</span>
          <span id="hud-lux">2700K · 328 LX</span>
        </div>
      </div>
    </div>
  </section>

  ${renderBlueprintBand(lang)}
  ${renderServicesBand(lang)}
  ${renderPortfolioBand(lang)}
  ${renderPhilosophyBand(lang)}
  ${renderMethodologyBand(lang)}
  ${locationHtml}`;
}

function buildAboutBody(lang) {
  const t = SITE_CONFIG.i18n[lang];
  return `
  <section class="archex-section" style="padding-top:8rem;">
    <div class="archex-wrap">
      <span class="archex-eyebrow">${esc(t.nav_about)}</span>
      <h1 class="hero-title" style="font-size:clamp(2.5rem,5.5vw,4.6rem);margin-bottom:1.25rem;">${esc(t.about_title)}</h1>
      <p style="max-width:660px;color:#A6A39B;font-size:1.05rem;margin:0 0 2rem;">${esc(t.about_desc)}</p>
      <a href="${esc(localizedPath(lang, "contact"))}" class="archex-btn archex-btn-gold">${esc(t.hero_cta_secondary)} ${ICONS.arrow}</a>
    </div>
  </section>
  ${renderPhilosophyBand(lang)}`;
}

function buildServiceBody(lang, svcIdx) {
  const s = SITE_CONFIG.services[svcIdx];
  const info = s[lang];
  const t = SITE_CONFIG.i18n[lang];
  return `
  <section class="archex-section" style="padding-top:8rem;">
    <div class="archex-wrap">
      <div class="archex-split">
        <div class="archex-col-6">
          <span class="archex-eyebrow">DISCIPLINE ${esc(s.index)} / 08</span>
          <h1 class="hero-title" style="font-size:clamp(2.4rem,5vw,4.2rem);margin-bottom:1.25rem;">${esc(info.title)}</h1>
          <p style="font-size:1.1rem;color:#DFC48E;margin:0 0 1rem;">${esc(info.summary)}</p>
          <p style="color:#A6A39B;margin:0 0 1.5rem;">${esc(info.dossier)}</p>
          <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:1rem;margin-bottom:1.75rem;">
            <span class="dossier-label">${esc(t.dossier_deliverables)}</span>
            <p style="margin:0;color:#F3F1EC;font-size:0.9rem;">${esc(info.deliverables)}</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <a href="${esc(localizedPath(lang, "contact"))}" class="archex-btn archex-btn-gold">${esc(t.hero_cta_secondary)} ${ICONS.arrow}</a>
            <a href="${esc(SITE_CONFIG.brand.whatsapp)}" target="_blank" rel="noopener noreferrer" class="archex-btn archex-btn-ghost">${esc(t.modal_cta)}</a>
          </div>
        </div>
        <div class="archex-col-6">
          <div class="archex-frame">
            <picture>
              <source srcset="${esc(s.avif)}" type="image/avif" />
              <img src="${esc(s.image)}" alt="${esc(info.title)}" width="${s.width}" height="${s.height}" loading="eager" decoding="async" style="width:100%;height:auto;" />
            </picture>
          </div>
        </div>
      </div>
    </div>
  </section>
  ${svcIdx === 1 ? renderBlueprintBand(lang) : ""}
  ${renderServicesBand(lang)}`;
}

function buildContactBody(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const b = SITE_CONFIG.brand;
  return `
  <section class="archex-section" style="padding-top:8rem;min-height:82vh;">
    <div class="archex-wrap">
      <div class="archex-split" style="align-items:start;">
        <div class="archex-col-5">
          <span class="archex-eyebrow">${esc(t.contact_eyebrow)}</span>
          <h1 class="hero-title" style="font-size:clamp(2.4rem,5vw,4rem);margin-bottom:1rem;">${esc(t.contact_title)}</h1>
          <p style="color:#A6A39B;margin:0 0 2rem;">${esc(t.contact_desc)}</p>
          <div style="border-top:1px solid rgba(255,255,255,0.08);">
            <div style="padding-block:1rem;border-bottom:1px solid rgba(255,255,255,0.08);"><span class="dossier-label">Email</span><a href="mailto:${esc(b.email)}" style="color:#F3F1EC;text-decoration:none;">${esc(b.email)}</a></div>
            <div style="padding-block:1rem;border-bottom:1px solid rgba(255,255,255,0.08);"><span class="dossier-label">WhatsApp</span><a href="${esc(b.whatsapp)}" target="_blank" rel="noopener noreferrer" class="font-mono-spec is-numeric" style="color:#F3F1EC;text-decoration:none;font-size:13px;">${esc(b.phoneDisplay)}</a></div>
            <div style="padding-block:1rem;border-bottom:1px solid rgba(255,255,255,0.08);"><span class="dossier-label">Datum</span><span class="archex-datum">${esc(b.coordinates)} · Global Remote Desk</span></div>
          </div>
        </div>
        <div class="archex-col-7">
          <div class="archex-form-card">
            <form id="superAjaxForm" class="archex-form-grid" data-msg-sending="${esc(t.form_sending)}" data-msg-success="${esc(t.form_success)}" data-msg-error="${esc(t.form_error)}">
              <input type="hidden" name="access_key" value="${esc(b.web3formsKey)}" />
              <input type="hidden" name="subject" value="New Project Briefing — Antonio Bishik ARCHEX" />
              <div class="archex-form-grid archex-form-grid-2">
                <div><label class="dossier-label" for="f-name">${esc(t.form_name)}</label><input id="f-name" name="name" type="text" required class="archex-input" placeholder="${esc(t.form_name)}" /></div>
                <div><label class="dossier-label" for="f-email">${esc(t.form_email)}</label><input id="f-email" name="email" type="email" required class="archex-input" placeholder="name@studio.com" /></div>
              </div>
              <div>
                <label class="dossier-label" for="f-disc">${esc(t.form_discipline)}</label>
                <select id="f-disc" name="discipline" class="archex-input">${SITE_CONFIG.services.map(s => `<option value="${esc(s.en.title)}">${esc(s[lang].title)}</option>`).join("")}</select>
              </div>
              <div><label class="dossier-label" for="f-msg">${esc(t.form_message)}</label><textarea id="f-msg" name="message" rows="5" required class="archex-input" placeholder="${esc(t.form_message)}"></textarea></div>
              <button type="submit" id="submitBtn" class="archex-btn archex-btn-gold" style="width:100%;">${esc(t.form_submit)} ${ICONS.arrow}</button>
              <div id="form-feedback" role="status" aria-live="polite" style="font-size:0.9rem;color:#DFC48E;"></div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function buildChefBody(lang) {
  const chef = SITE_CONFIG.chefIntelligence;
  const s = CHEF_STEALTH ? chef.stealth[lang] : chef.full[lang];
  return `
  <section class="archex-section" style="padding-top:8.5rem;min-height:86vh;display:flex;align-items:center;">
    <div class="archex-wrap">
      <div class="archex-split">
        <div class="archex-col-6">
          <span class="archex-eyebrow">${esc(s.eyebrow)}</span>
          ${CHEF_STEALTH ? `<div style="margin-bottom:1.25rem;"><span class="font-mono-spec" style="font-size:10.5px;color:#C8A96E;border:1px solid rgba(200,169,110,0.4);padding:5px 10px;">${esc(s.status)}</span></div>` : ""}
          <h1 class="hero-title" style="font-size:clamp(2.5rem,5vw,4.3rem);margin-bottom:1rem;">${esc(s.title)}</h1>
          <p style="font-family:var(--font-serif);font-size:1.45rem;color:#DFC48E;margin:0 0 1rem;">${esc(s.subtitle)}</p>
          ${CHEF_STEALTH ? `<p style="color:#A6A39B;margin:0 0 1.75rem;max-width:520px;">${esc(s.body)}</p>` : ""}
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <a href="${esc(localizedPath(lang, "contact"))}" class="archex-btn archex-btn-gold">${esc(s.cta)} ${ICONS.arrow}</a>
            <a href="${esc(localizedPath(lang, ""))}" class="archex-btn archex-btn-ghost">${esc(s.returnHome || "Return Home")}</a>
          </div>
        </div>
        <div class="archex-col-6">
          <div class="archex-frame">
            <picture>
              <source srcset="${esc(chef.avif)}" type="image/avif" />
              <img src="${esc(chef.image)}" alt="${esc(s.title)}" width="${chef.width}" height="${chef.height}" loading="eager" decoding="async" style="width:100%;height:auto;" />
            </picture>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function writePage(lang, pathname, html) {
  const rel = cleanPath(localizedPath(lang, pathname));
  const dir = rel ? path.join(DIST_DIR, rel) : DIST_DIR;
  ensureDir(dir);
  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
}

function writeSitemapAndRobots(urls) {
  const today = new Date().toISOString().split("T")[0];
  const sorted = [...new Set(urls)].sort((a, b) => a.localeCompare(b));
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const url of sorted) {
    const prio = url === `${BASE_URL}/` ? "1.0" : (/\/(ar|tr|es)\/?$/.test(url) || url.split("/").length >= 5 ? "0.9" : "0.8");
    xml += `  <url>\n    <loc>${url}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${prio}</priority>\n  </url>\n`;
  }
  xml += `</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), xml, "utf8");
  fs.writeFileSync(path.join(DIST_DIR, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`, "utf8");
  return sorted.length;
}

function build() {
  console.log(`Building ARCHEX Fusion (v=${CACHE_VER})...`);
  cleanDist();
  copyFolderSync(ASSETS_DIR, path.join(DIST_DIR, "assets"));
  copyFolderSync(PUBLIC_DIR, DIST_DIR);

  const sitemapUrls = [];
  let pageCount = 0;

  for (const lang of LANGUAGES) {
    const t = SITE_CONFIG.i18n[lang];

    writePage(lang, "", renderDocument({ lang, pathname: "", activeNav: "home", title: t.home_seo_title, description: t.home_seo_desc, bodyHtml: buildHomeBody(lang), includeSplash: true, include3D: true }));
    sitemapUrls.push(localizedUrl(lang, "")); pageCount++;

    writePage(lang, "about", renderDocument({ lang, pathname: "about", activeNav: "about", title: t.about_seo_title, description: t.about_seo_desc, bodyHtml: buildAboutBody(lang) }));
    sitemapUrls.push(localizedUrl(lang, "about")); pageCount++;

    writePage(lang, "architecture", renderDocument({ lang, pathname: "architecture", activeNav: "architecture", title: t.arch_seo_title, description: t.arch_seo_desc, bodyHtml: buildServiceBody(lang, 0) }));
    sitemapUrls.push(localizedUrl(lang, "architecture")); pageCount++;

    writePage(lang, "rendering", renderDocument({ lang, pathname: "rendering", activeNav: "rendering", title: t.render_seo_title, description: t.render_seo_desc, bodyHtml: buildServiceBody(lang, 1) }));
    sitemapUrls.push(localizedUrl(lang, "rendering")); pageCount++;

    writePage(lang, "web-development", renderDocument({ lang, pathname: "web-development", activeNav: "web-development", title: t.web_seo_title, description: t.web_seo_desc, bodyHtml: buildServiceBody(lang, 2) }));
    sitemapUrls.push(localizedUrl(lang, "web-development")); pageCount++;

    writePage(lang, "contact", renderDocument({ lang, pathname: "contact", activeNav: "contact", title: t.contact_seo_title, description: t.contact_seo_desc, bodyHtml: buildContactBody(lang) }));
    sitemapUrls.push(localizedUrl(lang, "contact")); pageCount++;

    const chefMeta = CHEF_STEALTH ? SITE_CONFIG.chefIntelligence.stealth[lang] : SITE_CONFIG.chefIntelligence.full[lang];
    writePage(lang, "chef-intelligence", renderDocument({
      lang, pathname: "chef-intelligence", activeNav: "chef-intelligence",
      title: chefMeta.pageTitle, description: chefMeta.pageDesc,
      robots: CHEF_ENABLED ? "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" : "noindex, nofollow",
      bodyHtml: buildChefBody(lang)
    }));
    if (CHEF_ENABLED) sitemapUrls.push(localizedUrl(lang, "chef-intelligence"));
    pageCount++;
  }

  for (const lang of LANGUAGES) {
    const lt = TRANSLATIONS[lang];
    for (const [countryKey, countryData] of Object.entries(LOCATIONS)) {
      if (!countryData || !Array.isArray(countryData.cities)) continue;
      const countryName = countryData.country_name || countryKey;
      for (const city of countryData.cities) {
        if (!city || !city.name || !city.slug) continue;
        const desc = (city.unique_descriptions && city.unique_descriptions[lang])
          ? city.unique_descriptions[lang]
          : replaceTokens(lt.location_text, { CITY: city.name, COUNTRY: countryName });
        const shortCity = city.name;
        const title = `${SITE_CONFIG.brand.fullName} | ${shortCity}`.slice(0, 64);
        const metaDesc = replaceTokens(lt.meta_desc, { CITY: shortCity, COUNTRY: countryName });
        const pathname = `${countryKey}/${city.slug}`;

        writePage(lang, pathname, renderDocument({
          lang, pathname, activeNav: "home", title, description: metaDesc,
          keywords: replaceTokens(lt.keywords, { CITY: shortCity, COUNTRY: countryName }),
          bodyHtml: buildHomeBody(lang, renderLocationBand({ lang, city: shortCity, country: countryName, description: desc })),
          includeSplash: false, include3D: true,
          city: shortCity, country: countryName, locationDescription: desc
        }));
        sitemapUrls.push(localizedUrl(lang, pathname));
        pageCount++;
      }
    }
  }

  const smCount = writeSitemapAndRobots(sitemapUrls);
  console.log(`Built ${pageCount} HTML pages · ${smCount} sitemap URLs · chefEnabled=${CHEF_ENABLED} · stealth=${CHEF_STEALTH}`);
}

build();
