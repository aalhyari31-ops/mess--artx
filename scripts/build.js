const fs = require("fs");
const path = require("path");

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

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanDist() {
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  ensureDir(DIST_DIR);
}

function copyFolderSync(from, to) {
  if (!fs.existsSync(from)) return;
  ensureDir(to);
  for (const item of fs.readdirSync(from)) {
    const src = path.join(from, item);
    const dst = path.join(to, item);
    const stat = fs.lstatSync(src);
    if (stat.isDirectory()) {
      copyFolderSync(src, dst);
    } else if (stat.size > 0) {
      fs.copyFileSync(src, dst);
    }
  }
}

function esc(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function cleanPath(value = "") {
  return String(value).replace(/^\/+/, "").replace(/\/+$/, "").replace(/\/+/g, "/");
}

function localizedPath(lang, pathname = "") {
  const clean = cleanPath(pathname);
  if (!clean) return lang === "en" ? "/" : `/${lang}/`;
  return lang === "en" ? `/${clean}/` : `/${lang}/${clean}/`;
}

function localizedUrl(lang, pathname = "") {
  return `${BASE_URL}${localizedPath(lang, pathname)}`;
}

function replaceTokens(text, tokens) {
  let out = String(text || "");
  for (const [k, v] of Object.entries(tokens)) {
    out = out.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"), v);
  }
  return out;
}

/* ==========================================================================
   ICON HELPERS (INLINE CRISP MONOLINE SVGs — ZERO FONT AWESOME CDN)
   ========================================================================== */
const ICONS = {
  arrowRight: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.25"/></svg>`,
  chevronDown: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" stroke-width="1.25"/></svg>`,
  globe: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.15"/><path d="M1.75 8h12.5M8 1.75c2.2 2 2.2 10.5 0 12.5M8 1.75c-2.2 2-2.2 10.5 0 12.5" stroke="currentColor" stroke-width="1.1"/></svg>`,
  menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 8h18M3 16h18" stroke="currentColor" stroke-width="1.4"/></svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="1.35"/></svg>`,
  chevronsLR: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.5 5.5L3 10l4.5 4.5M12.5 5.5L17 10l-4.5 4.5" stroke="currentColor" stroke-width="1.35"/></svg>`,
  whatsapp: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.79 13.5L3 21l4.65-1.22A9 9 0 1 0 12 3z" stroke="currentColor" stroke-width="1.4"/><path d="M9.2 8.7c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .5.3l.7 1.6c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3-.1.5.4.8 1.4 1.8 2.4 2.2.2.1.4 0 .5-.1l.6-.6c.2-.2.3-.2.6-.1l1.5.7c.2.1.4.2.4.4 0 .3-.2 1-.6 1.4-.4.4-1.2.6-2 .4-1.2-.3-2.9-1.2-4.3-2.6-1.4-1.4-2.1-2.9-2.2-3.9-.1-.6.2-1.1.4-1.4z" fill="currentColor"/></svg>`,
  brandMark: `<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1" y="1" width="30" height="30" stroke="#C8A96E" stroke-opacity="0.55" stroke-width="1"/><path d="M8.5 23.5L16 8.5l7.5 15" stroke="#C8A96E" stroke-width="1.4"/><line x1="11.2" y1="18.2" x2="20.8" y2="18.2" stroke="#C8A96E" stroke-width="1"/></svg>`
};

/* ==========================================================================
   SCHEMAS
   ========================================================================== */
function buildSchemas({ url, title, description, lang, pathname, city, country, locationDescription }) {
  const brand = SITE_CONFIG.brand;
  const schemas = [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: brand.fullName,
      url: BASE_URL,
      logo: `${BASE_URL}${brand.logo}`,
      email: brand.email,
      telephone: brand.phone,
      sameAs: [brand.instagram],
      knowsAbout: [
        "Architecture",
        "Architectural Design",
        "3D Visualization",
        "Interior Architecture",
        "Smart Home Automation",
        "Web Engineering"
      ],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: brand.phone,
        email: brand.email,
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
    schemas.push({
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: BASE_URL,
      name: brand.fullName,
      publisher: { "@id": `${BASE_URL}/#organization` }
    });
  }

  if (city && country) {
    schemas.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: `${brand.fullName} — ${city}`,
      description: locationDescription,
      provider: { "@id": `${BASE_URL}/#organization` },
      areaServed: {
        "@type": "City",
        name: city,
        containedInPlace: { "@type": "Country", name: country }
      },
      serviceType: [
        "Architectural Design",
        "3D Visualization",
        "Web Engineering",
        "Smart Spatial Systems"
      ]
    });

    schemas.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: FAQ.map(item => ({
        "@type": "Question",
        name: replaceTokens(item.question, { CITY: city, COUNTRY: country }),
        acceptedAnswer: {
          "@type": "Answer",
          text: replaceTokens(item.answer, { CITY: city, COUNTRY: country })
        }
      }))
    });
  }

  return { "@context": "https://schema.org", "@graph": schemas };
}

/* ==========================================================================
   SHARED LAYOUT SHELL
   ========================================================================== */
function getNavItems(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const items = [
    { key: "home", label: t.nav_home, path: "" },
    { key: "about", label: t.nav_about, path: "about" },
    { key: "architecture", label: t.nav_architecture, path: "architecture" },
    { key: "rendering", label: t.nav_rendering, path: "rendering" },
    { key: "web-development", label: t.nav_web, path: "web-development" }
  ];
  if (CHEF_ENABLED) {
    items.push({ key: "chef-intelligence", label: t.nav_chef, path: "chef-intelligence" });
  }
  return items;
}

function renderDocument({
  lang,
  pathname,
  activeNav,
  title,
  description,
  keywords = "",
  robots = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  bodyHtml,
  include3D = false,
  includeLcpPreload = false,
  city = null,
  country = null,
  locationDescription = ""
}) {
  const meta = LANGUAGE_META[lang];
  const t = SITE_CONFIG.i18n[lang];
  const brand = SITE_CONFIG.brand;
  const canonicalUrl = localizedUrl(lang, pathname);
  const navItems = getNavItems(lang);

  const hreflangTags = LANGUAGES.map(
    l => `<link rel="alternate" hreflang="${LANGUAGE_META[l].htmlLang}" href="${esc(localizedUrl(l, pathname))}" />`
  )
    .concat(`<link rel="alternate" hreflang="x-default" href="${esc(localizedUrl("en", pathname))}" />`)
    .join("\n  ");

  const schemaJson = JSON.stringify(
    buildSchemas({ url: canonicalUrl, title, description, lang, pathname, city, country, locationDescription }),
    null,
    2
  );

  const langMenuLinks = LANGUAGES.map(l => {
    const active = l === lang ? `aria-current="page"` : "";
    return `<li><a href="${esc(localizedPath(l, pathname))}" ${active}><span>${esc(LANGUAGE_META[l].label)}</span><span class="font-mono-spec text-[10px]">${LANGUAGE_META[l].code}</span></a></li>`;
  }).join("");

  const mobileLangLinks = LANGUAGES.map(l => {
    const cls = l === lang ? "text-[#C8A96E] border-[#C8A96E]" : "text-[#A6A39B] border-white/10";
    return `<a href="${esc(localizedPath(l, pathname))}" class="px-3 py-1.5 border ${cls} font-mono-spec text-xs no-underline">${LANGUAGE_META[l].code}</a>`;
  }).join("");

  const audioCfg = SITE_CONFIG.audio || {};
  const audioEnabled = Boolean(FEATURES.enableAmbientAudio !== false && audioCfg.enabled !== false);
  const audioTrack = audioCfg.primaryTrack || "/assets/sound/mafia-song.mp3";
  const audioVol = Number.isFinite(audioCfg.defaultVolume) ? audioCfg.defaultVolume : 0.25;

  const eqBarsHtml = `<span class="eq-bars" aria-hidden="true"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></span>`;

  const desktopSoundHtml = audioEnabled
    ? `<div class="sound-control-wrap">
          <button type="button" id="sound-toggle-btn" class="sound-eq-btn" data-sound-toggle aria-pressed="false" aria-label="${esc(t.sound_play)}" data-label-play="${esc(t.sound_play)}" data-label-mute="${esc(t.sound_mute)}">
            ${eqBarsHtml}
          </button>
          <input type="range" id="ambient-vol-slider" class="ambient-vol-range" min="0" max="1" step="0.01" value="${audioVol}" aria-label="${esc(t.sound_volume)}" />
        </div>`
    : "";

  const mobileSoundHtml = audioEnabled
    ? `<button type="button" class="sound-eq-btn" data-sound-toggle aria-pressed="false" aria-label="${esc(t.sound_play)}" data-label-play="${esc(t.sound_play)}" data-label-mute="${esc(t.sound_mute)}">
          ${eqBarsHtml}
        </button>`
    : "";

  const audioElementHtml = audioEnabled
    ? `\n  <audio id="archex-ambient-audio" loop preload="none"><source src="${esc(audioTrack)}" type="audio/mpeg" /></audio>`
    : "";

  const threeScripts = include3D
    ? `
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer fetchpriority="low"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js" defer fetchpriority="low"></script>
  <script src="/assets/js/hero-3d.js" defer></script>`
    : "";

  const gsapScripts = `
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer fetchpriority="low"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer fetchpriority="low"></script>`;

  const preloadLcp = includeLcpPreload
    ? `<link rel="preload" as="image" type="image/avif" href="${esc(SITE_CONFIG.blueprintPlate.afterAvif)}" fetchpriority="high">`
    : "";

  const projectsPayload = JSON.stringify(
    PROJECTS.map(p => ({
      id: p.id,
      plate: p.plate,
      image: p.image,
      avif: p.avif,
      width: p.width,
      height: p.height,
      coordinates: p.coordinates,
      year: p.year,
      ...p[lang]
    }))
  );

  const servicesPayload = JSON.stringify(
    SITE_CONFIG.services.map(s => ({
      id: s.id,
      index: s.index,
      image: s.image,
      avif: s.avif,
      width: s.width,
      height: s.height,
      ...s[lang]
    }))
  );

  return `<!DOCTYPE html>
<html lang="${meta.htmlLang}" dir="${meta.dir}" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${keywords ? `<meta name="keywords" content="${esc(keywords)}" />` : ""}
  <meta name="author" content="${esc(brand.fullName)}" />
  <meta name="theme-color" content="#060606" />
  <meta name="robots" content="${esc(robots)}" />
  <link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  ${hreflangTags}

  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(`${BASE_URL}${brand.ogImage}`)}" />
  <meta property="og:locale" content="${meta.locale}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(`${BASE_URL}${brand.ogImage}`)}" />

  <link rel="preconnect" href="https://fonts.googleapis.com" crossorigin />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  ${preloadLcp}
  <link rel="stylesheet" href="/assets/css/tailwind.css" />
  <link rel="stylesheet" href="/assets/css/style.css" />
  <link rel="stylesheet" href="${GOOGLE_FONTS_URL}" media="print" onload="this.media='all'" />
  <noscript><link rel="stylesheet" href="${GOOGLE_FONTS_URL}" /></noscript>

  <script type="application/ld+json">
${schemaJson}
  </script>
</head>
<body>
  <a href="#main-content" class="skip-link">${esc(t.skip_link)}</a>
  <div id="scroll-progress-bar" class="scroll-progress-bar" aria-hidden="true"></div>
  <div id="session-veil" class="session-veil" aria-hidden="true"></div>
  <div id="arch-cursor-ring" class="arch-cursor-ring" aria-hidden="true"></div>
  <div class="arch-grid-backdrop" aria-hidden="true"></div>

  <header id="site-header" class="site-header">
    <div class="arch-container flex items-center justify-between gap-4">
      <a href="${esc(localizedPath(lang, ""))}" class="flex items-center gap-3 no-underline shrink-0" aria-label="${esc(brand.fullName)}">
        ${ICONS.brandMark}
        <span class="flex flex-col leading-none">
          <span class="font-mono-spec text-[9px] text-[#C8A96E] tracking-[0.26em]">${esc(brand.name)}</span>
          <span class="font-heading text-[20px] text-[#F3F1EC] tracking-[0.12em] mt-0.5">${esc(brand.mark)}</span>
        </span>
      </a>

      <nav class="hidden lg:flex items-center gap-7" aria-label="Primary">
        ${navItems
          .map(
            item => `<a href="${esc(localizedPath(lang, item.path))}" class="nav-link ${activeNav === item.key ? "is-active" : ""}">${esc(item.label)}</a>`
          )
          .join("\n        ")}
      </nav>

      <div class="hidden lg:flex items-center gap-3.5 shrink-0">
        ${desktopSoundHtml}
        <div class="lang-switcher">
          <button type="button" class="lang-trigger" aria-haspopup="true" aria-expanded="false" aria-label="Select language">
            ${ICONS.globe}
            <span>${meta.code}</span>
            ${ICONS.chevronDown}
          </button>
          <ul class="lang-menu" role="menu">
            ${langMenuLinks}
          </ul>
        </div>
        <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-ghost py-2.5 px-5 text-[11px]">${esc(t.nav_contact)}</a>
      </div>

      <div class="flex lg:hidden items-center gap-2 shrink-0">
        ${mobileSoundHtml}
        <button id="mobile-menu-btn" type="button" class="inline-flex items-center justify-center w-10 h-10 border border-[#C8A96E]/35 bg-transparent text-[#F3F1EC] cursor-pointer" aria-label="Open navigation menu" aria-controls="mobile-drawer" aria-expanded="false">
          ${ICONS.menu}
        </button>
      </div>
    </div>
  </header>

  <div id="mobile-drawer" class="mobile-drawer" aria-hidden="true">
    <nav aria-label="Mobile">
      ${navItems
        .map(
          (item, i) => `<a href="${esc(localizedPath(lang, item.path))}" class="mobile-drawer-link"><span>${esc(item.label)}</span><span class="font-mono-spec text-xs text-[#C8A96E]">0${i + 1}</span></a>`
        )
        .join("\n      ")}
      <a href="${esc(localizedPath(lang, "contact"))}" class="mobile-drawer-link"><span>${esc(t.nav_contact)}</span><span class="font-mono-spec text-xs text-[#C8A96E]">→</span></a>
    </nav>
    <div class="pt-8 border-t border-white/10">
      <p class="cad-coord mb-3">${esc(brand.coordinates)} · ${esc(brand.edition)}</p>
      <div class="flex flex-wrap gap-2">${mobileLangLinks}</div>
    </div>
  </div>

  <main id="main-content" class="relative z-10">
    ${bodyHtml}
  </main>

  <footer class="relative z-10 bg-[#060606] border-t border-[#C8A96E]/20 py-16">
    <div class="arch-container">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
        <div class="md:col-span-5">
          <div class="flex items-center gap-3 mb-5">
            ${ICONS.brandMark}
            <span class="font-heading text-2xl tracking-[0.12em] text-[#F3F1EC]">${esc(brand.mark)}</span>
          </div>
          <p class="text-sm text-[#A6A39B] max-w-md leading-relaxed mb-5">${esc(t.footer_statement)}</p>
          <p class="cad-coord">${esc(brand.coordinates)} · ${esc(brand.scale)} · ${esc(brand.edition)}</p>
        </div>

        <div class="md:col-span-3">
          <h2 class="font-mono-spec text-[11px] text-[#C8A96E] mb-4">${esc(t.footer_nav_title)}</h2>
          <ul class="space-y-2.5 list-none p-0 m-0">
            ${navItems
              .map(
                item => `<li><a href="${esc(localizedPath(lang, item.path))}" class="text-sm text-[#A6A39B] hover:text-[#F3F1EC] no-underline transition-colors">${esc(item.label)}</a></li>`
              )
              .join("\n            ")}
            <li><a href="${esc(localizedPath(lang, "contact"))}" class="text-sm text-[#A6A39B] hover:text-[#F3F1EC] no-underline transition-colors">${esc(t.nav_contact)}</a></li>
          </ul>
        </div>

        <div class="md:col-span-4">
          <h2 class="font-mono-spec text-[11px] text-[#C8A96E] mb-4">${esc(t.footer_contact_title)}</h2>
          <div class="space-y-2.5 text-sm text-[#A6A39B]">
            <p class="m-0"><a href="mailto:${esc(brand.email)}" class="text-[#F3F1EC] hover:text-[#C8A96E] no-underline">${esc(brand.email)}</a></p>
            <p class="m-0"><a href="tel:${esc(brand.phone)}" class="font-mono-spec is-numeric text-xs text-[#A6A39B] hover:text-[#C8A96E] no-underline">${esc(brand.phoneDisplay)}</a></p>
            <p class="m-0"><a href="${esc(brand.instagram)}" target="_blank" rel="noopener noreferrer" class="text-[#A6A39B] hover:text-[#C8A96E] no-underline">Instagram · @antoniobishik</a></p>
          </div>
          <p class="cad-coord mt-6">${esc(t.footer_regions)}</p>
        </div>
      </div>

      <div class="pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-[#7E7B74]">
        <span>© ${new Date().getFullYear()} ${esc(brand.fullName)}. ${esc(t.footer_rights)}</span>
        <span class="cad-coord">${esc(brand.elevation)} · ${esc(meta.code)}</span>
      </div>
    </div>
  </footer>

  <a href="${esc(brand.whatsapp)}" target="_blank" rel="noopener noreferrer" class="arch-concierge" aria-label="${esc(t.wa_label)}">
    ${ICONS.whatsapp}
  </a>

  ${renderLightboxModal(lang)}
  ${renderServiceModal(lang)}

  <script id="archex-projects-data" type="application/json">${projectsPayload}</script>
  <script id="archex-services-data" type="application/json">${servicesPayload}</script>${audioElementHtml}${gsapScripts}${threeScripts}
  <script src="/assets/js/main.js" defer></script>
</body>
</html>`;
}

/* ==========================================================================
   REUSABLE MONOGRAPH COMPONENTS
   ========================================================================== */
function renderBlueprintSection(lang) {
  const bp = SITE_CONFIG.blueprintPlate;
  const copy = bp[lang];
  return `
  <section id="blueprint-plate" class="arch-section plate-obsidian border-b border-[#C8A96E]/16">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10" data-reveal>
        <div class="lg:col-span-7">
          <span class="arch-eyebrow mb-4">${esc(copy.eyebrow)}</span>
          <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl text-[#F3F1EC] m-0 leading-tight">${esc(copy.title)}</h2>
        </div>
        <div class="lg:col-span-5 lg:pb-1">
          <p class="text-sm sm:text-base text-[#A6A39B] leading-relaxed m-0 mb-3">${esc(copy.desc)}</p>
          <p class="cad-coord m-0">${esc(bp.coordinates)} · ${esc(copy.hint)}</p>
        </div>
      </div>

      <div class="blueprint-stage" data-blueprint-slider>
        <div class="blueprint-layer">
          <picture>
            <source srcset="${esc(bp.afterAvif)}" type="image/avif" />
            <img src="${esc(bp.afterImage)}" alt="${esc(copy.afterLabel)}" width="${bp.width}" height="${bp.height}" loading="eager" decoding="async" fetchpriority="high" />
          </picture>
        </div>
        <div class="blueprint-layer blueprint-before">
          <picture>
            <source srcset="${esc(bp.beforeAvif)}" type="image/avif" />
            <img src="${esc(bp.beforeImage)}" alt="${esc(copy.beforeLabel)}" width="${bp.width}" height="${bp.height}" loading="eager" decoding="async" />
          </picture>
        </div>
        <span class="blueprint-badge blueprint-badge-start">${esc(copy.beforeLabel)}</span>
        <span class="blueprint-badge blueprint-badge-end">${esc(copy.afterLabel)} · <span data-blueprint-readout>50%</span></span>
        <div class="blueprint-divider">
          <button type="button" class="blueprint-handle" data-blueprint-handle role="slider" aria-label="${esc(copy.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
            ${ICONS.chevronsLR}
          </button>
        </div>
      </div>
    </div>
  </section>`;
}

function renderMonographLimestoneBand(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const plates = SITE_CONFIG.monographPlates;
  const stats = (t.mono_stats || [])
    .map(
      st => `
      <div class="border-t border-[#111113]/15 pt-4">
        <div class="font-heading text-3xl sm:text-4xl text-[#111113]">${esc(st.value)}</div>
        <div class="font-mono-spec text-[10px] text-[#4A4741] mt-1">${esc(st.label)}</div>
      </div>`
    )
    .join("");

  return `
  <section class="arch-section plate-limestone">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-14" data-reveal>
        <div class="lg:col-span-5">
          <span class="arch-eyebrow mb-4">${esc(t.mono_eyebrow)}</span>
          <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl text-[#111113] m-0 leading-tight">${esc(t.mono_title)}</h2>
        </div>
        <div class="lg:col-span-7 lg:pt-8">
          <p class="font-heading text-xl sm:text-2xl text-[#111113] leading-snug mb-5">${esc(t.mono_lead)}</p>
          <p class="text-sm sm:text-base text-[#4A4741] leading-relaxed mb-8 max-w-2xl">${esc(t.mono_body)}</p>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-6">${stats}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <figure class="lg:col-span-6 m-0">
          <div class="border border-[#111113]/15 bg-[#F3F1EC] overflow-hidden">
            <picture>
              <source srcset="${esc(plates.axonometric.avif)}" type="image/avif" />
              <img src="${esc(plates.axonometric.image)}" alt="${esc(t.mono_caption_1)}" width="${plates.axonometric.width}" height="${plates.axonometric.height}" loading="lazy" decoding="async" class="w-full h-auto" />
            </picture>
          </div>
          <figcaption class="font-mono-spec text-[10px] text-[#4A4741] mt-3">${esc(t.mono_caption_1)}</figcaption>
        </figure>
        <figure class="lg:col-span-6 m-0">
          <div class="border border-[#111113]/15 bg-[#F3F1EC] overflow-hidden">
            <picture>
              <source srcset="${esc(plates.masterplan.avif)}" type="image/avif" />
              <img src="${esc(plates.masterplan.image)}" alt="${esc(t.mono_caption_2)}" width="${plates.masterplan.width}" height="${plates.masterplan.height}" loading="lazy" decoding="async" class="w-full h-auto" />
            </picture>
          </div>
          <figcaption class="font-mono-spec text-[10px] text-[#4A4741] mt-3">${esc(t.mono_caption_2)}</figcaption>
        </figure>
      </div>
    </div>
  </section>`;
}

function renderServicesGrid(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const cards = SITE_CONFIG.services
    .map(svc => {
      const s = svc[lang];
      const inner = `
        <div>
          <div class="flex items-center justify-between mb-8">
            <span class="font-mono-spec is-numeric text-[11px] text-[#C8A96E]">${esc(svc.index)} / 08</span>
            <span class="discipline-arrow text-[#A6A39B]">${ICONS.arrowRight}</span>
          </div>
          <h3 class="font-heading text-2xl text-[#F3F1EC] mb-3 m-0">${esc(s.title)}</h3>
          <p class="text-sm text-[#A6A39B] leading-relaxed m-0">${esc(s.summary)}</p>
        </div>
        <div class="mt-6 pt-4 border-t border-white/10 font-mono-spec text-[10px] text-[#7E7B74]">
          ${esc(s.deliverables.split(" · ").slice(0, 2).join(" · "))}
        </div>`;

      if (svc.route) {
        return `<a href="${esc(localizedPath(lang, svc.route))}" class="discipline-card" data-reveal>${inner}</a>`;
      }
      return `<button type="button" data-service-modal="${svc.id}" class="discipline-card" data-reveal>${inner}</button>`;
    })
    .join("\n        ");

  return `
  <section id="services" class="arch-section plate-basalt">
    <div class="arch-container">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <span class="arch-eyebrow mb-4">${esc(t.services_eyebrow)}</span>
          <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl text-[#F3F1EC] m-0">${esc(t.services_title)}</h2>
        </div>
        <p class="text-sm text-[#A6A39B] m-0 max-w-sm">${esc(t.services_hint)}</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        ${cards}
      </div>
    </div>
  </section>`;
}

function renderPortfolioGrid(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const colSpans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7", "lg:col-span-6", "lg:col-span-6"];

  const cards = PROJECTS.map((p, idx) => {
    const info = p[lang];
    const isLight = p.surface === "limestone";
    const span = colSpans[idx % colSpans.length];
    return `
      <button type="button" data-project-index="${idx}" class="exhibition-card ${isLight ? "is-limestone" : ""} ${span}" data-reveal>
        <div class="exhibition-media">
          <picture>
            <source srcset="${esc(p.avif)}" type="image/avif" />
            <img src="${esc(p.image)}" alt="${esc(info.title)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async" />
          </picture>
        </div>
        <div class="p-6 flex flex-col justify-between gap-4 flex-1 w-full">
          <div>
            <div class="flex items-center justify-between gap-3 mb-2">
              <span class="font-mono-spec is-numeric text-[10px] ${isLight ? "text-[#6E5830]" : "text-[#C8A96E]"}">${esc(p.plate)}</span>
              <span class="cad-coord">${esc(p.coordinates)}</span>
            </div>
            <h3 class="font-heading text-2xl sm:text-[1.7rem] m-0 mb-1.5 ${isLight ? "text-[#111113]" : "text-[#F3F1EC]"}">${esc(info.title)}</h3>
            <p class="text-sm m-0 ${isLight ? "text-[#4A4741]" : "text-[#A6A39B]"}">${esc(info.subtitle)}</p>
          </div>
          <div class="flex items-center justify-between pt-4 border-t ${isLight ? "border-[#111113]/15 text-[#111113]" : "border-white/10 text-[#F3F1EC]"}">
            <span class="font-mono-spec text-[10px]">${esc(info.scale)}</span>
            <span class="inline-flex items-center gap-2 font-mono-spec text-[10px] ${isLight ? "text-[#6E5830]" : "text-[#C8A96E]"}">${esc(t.portfolio_open)} ${ICONS.arrowRight}</span>
          </div>
        </div>
      </button>`;
  }).join("\n      ");

  return `
  <section id="portfolio" class="arch-section plate-obsidian">
    <div class="arch-container">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <span class="arch-eyebrow mb-4">${esc(t.portfolio_eyebrow)}</span>
          <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl text-[#F3F1EC] m-0">${esc(t.portfolio_title)}</h2>
        </div>
        <p class="text-sm text-[#A6A39B] m-0 max-w-sm">${esc(t.portfolio_hint)}</p>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        ${cards}
      </div>
    </div>
  </section>`;
}

function renderMethodologySection(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const steps = SITE_CONFIG.methodology
    .map((m, idx) => {
      const info = m[lang];
      const reverse = idx % 2 === 1;
      return `
      <article class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-10 border-t border-white/10" data-reveal>
        <div class="lg:col-span-5 ${reverse ? "lg:order-2" : ""}">
          <div class="border border-[#C8A96E]/25 overflow-hidden bg-[#060606]">
            <picture>
              <source srcset="${esc(m.avif)}" type="image/avif" />
              <img src="${esc(m.image)}" alt="${esc(info.title)}" width="${m.width}" height="${m.height}" loading="lazy" decoding="async" class="w-full h-auto" />
            </picture>
          </div>
        </div>
        <div class="lg:col-span-7 ${reverse ? "lg:order-1" : ""}">
          <div class="flex items-center gap-4 mb-4">
            <span class="font-mono-spec is-numeric text-xs text-[#C8A96E]">${esc(m.index)}</span>
            <span class="h-px w-8 bg-[#C8A96E]/40"></span>
            <span class="cad-coord">${esc(m.spec)}</span>
          </div>
          <h3 class="font-heading text-3xl sm:text-4xl text-[#F3F1EC] mb-4 m-0">${esc(info.title)}</h3>
          <p class="text-base text-[#A6A39B] leading-relaxed max-w-xl m-0">${esc(info.desc)}</p>
        </div>
      </article>`;
    })
    .join("\n      ");

  return `
  <section id="process" class="arch-section plate-basalt">
    <div class="arch-container">
      <div class="mb-10">
        <span class="arch-eyebrow mb-4">${esc(t.process_eyebrow)}</span>
        <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl text-[#F3F1EC] m-0">${esc(t.process_title)}</h2>
      </div>
      ${steps}
    </div>
  </section>`;
}

function renderChefHomepageBand(lang) {
  if (!CHEF_ENABLED) return "";
  const chef = SITE_CONFIG.chefIntelligence;
  const copy = CHEF_STEALTH ? chef.stealth[lang] : chef.full[lang];
  return `
  <section class="arch-section plate-obsidian border-t border-[#C8A96E]/25">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-6">
          <div class="border border-[#C8A96E]/30 overflow-hidden bg-[#060606]">
            <picture>
              <source srcset="${esc(chef.avif)}" type="image/avif" />
              <img src="${esc(chef.image)}" alt="${esc(copy.title)}" width="${chef.width}" height="${chef.height}" loading="lazy" decoding="async" class="w-full h-auto" />
            </picture>
          </div>
        </div>
        <div class="lg:col-span-6">
          <span class="arch-eyebrow mb-4">${esc(copy.eyebrow)}</span>
          <h2 class="font-heading text-3xl sm:text-5xl text-[#F3F1EC] mb-4 m-0">${esc(copy.title)}</h2>
          <p class="text-base text-[#A6A39B] leading-relaxed mb-8 max-w-lg">${esc(copy.subtitle)}</p>
          <a href="${esc(localizedPath(lang, "chef-intelligence"))}" class="arch-btn arch-btn-ghost">${esc(copy.cta)} ${ICONS.arrowRight}</a>
        </div>
      </div>
    </div>
  </section>`;
}

function renderLightboxModal(lang) {
  const t = SITE_CONFIG.i18n[lang];
  return `
  <div id="arch-lightbox" class="arch-modal" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="lb-title">
    <div class="arch-modal-panel">
      <div class="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <span id="lb-plate" class="font-mono-spec is-numeric text-[11px] text-[#C8A96E]"></span>
        <div class="flex items-center gap-3">
          <span id="lb-coords" class="cad-coord hidden sm:inline"></span>
          <button type="button" id="lb-close" class="w-9 h-9 inline-flex items-center justify-center border border-white/15 bg-transparent text-[#F3F1EC] hover:border-[#C8A96E] hover:text-[#C8A96E] cursor-pointer" aria-label="${esc(t.dossier_close)}">
            ${ICONS.close}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12">
        <div class="lg:col-span-7 bg-[#060606] border-b lg:border-b-0 lg:border-e border-white/10 flex items-center">
          <picture class="w-full">
            <source id="lb-avif" srcset="" type="image/avif" />
            <img id="lb-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" width="1600" height="1000" class="w-full h-auto" />
          </picture>
        </div>

        <div class="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p id="lb-subtitle" class="font-mono-spec text-[10px] text-[#C8A96E] mb-2 m-0"></p>
            <h3 id="lb-title" class="font-heading text-3xl text-[#F3F1EC] mb-4 m-0 leading-tight"></h3>
            <p id="lb-summary" class="text-sm text-[#A6A39B] leading-relaxed mb-5"></p>

            <div class="dossier-grid mb-5">
              <div class="dossier-cell pe-4">
                <span class="dossier-label">${esc(t.dossier_typology)}</span>
                <span id="lb-typology" class="dossier-value"></span>
              </div>
              <div class="dossier-cell">
                <span class="dossier-label">${esc(t.dossier_scale)}</span>
                <span id="lb-scale" class="dossier-value font-mono-spec is-numeric text-xs"></span>
              </div>
              <div class="dossier-cell pe-4">
                <span class="dossier-label">${esc(t.dossier_location)}</span>
                <span id="lb-location" class="dossier-value"></span>
              </div>
              <div class="dossier-cell">
                <span class="dossier-label">${esc(t.dossier_scope)}</span>
                <span id="lb-scope" class="dossier-value"></span>
              </div>
            </div>

            <div class="mb-4">
              <span class="dossier-label">${esc(t.dossier_deliverables)}</span>
              <p id="lb-deliverables" class="text-sm text-[#F3F1EC] m-0"></p>
            </div>
            <div class="mb-3">
              <span class="dossier-label">${esc(t.dossier_challenge)}</span>
              <p id="lb-challenge" class="text-xs text-[#A6A39B] leading-relaxed m-0"></p>
            </div>
            <div>
              <span class="dossier-label">${esc(t.dossier_solution)}</span>
              <p id="lb-solution" class="text-xs text-[#A6A39B] leading-relaxed m-0"></p>
            </div>
          </div>

          <div class="flex items-center justify-between pt-4 border-t border-white/10">
            <button type="button" id="lb-prev" class="arch-btn arch-btn-ghost py-2 px-4 text-[10px]">${esc(t.dossier_prev)}</button>
            <button type="button" id="lb-next" class="arch-btn arch-btn-ghost py-2 px-4 text-[10px]">${esc(t.dossier_next)}</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function renderServiceModal(lang) {
  const t = SITE_CONFIG.i18n[lang];
  return `
  <div id="service-modal" class="arch-modal" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="sm-title">
    <div class="arch-modal-panel max-w-3xl">
      <div class="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <span id="sm-index" class="font-mono-spec is-numeric text-[11px] text-[#C8A96E]"></span>
        <button type="button" id="sm-close" class="w-9 h-9 inline-flex items-center justify-center border border-white/15 bg-transparent text-[#F3F1EC] hover:border-[#C8A96E] hover:text-[#C8A96E] cursor-pointer" aria-label="${esc(t.dossier_close)}">
          ${ICONS.close}
        </button>
      </div>
      <div class="bg-[#060606] border-b border-white/10">
        <img id="sm-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" width="1600" height="1000" class="w-full max-h-[300px] object-cover" />
      </div>
      <div class="p-6 sm:p-8">
        <h3 id="sm-title" class="font-heading text-3xl text-[#F3F1EC] mb-4 m-0"></h3>
        <p id="sm-dossier" class="text-sm sm:text-base text-[#A6A39B] leading-relaxed mb-6"></p>
        <div class="border-t border-white/10 pt-4 mb-6">
          <span class="dossier-label">${esc(t.dossier_deliverables)}</span>
          <p id="sm-deliverables" class="text-sm text-[#F3F1EC] m-0"></p>
        </div>
        <div class="flex flex-wrap gap-3">
          <a id="sm-wa" href="${esc(SITE_CONFIG.brand.whatsapp)}" data-wa-base="${esc(SITE_CONFIG.brand.whatsapp)}" target="_blank" rel="noopener noreferrer" class="arch-btn arch-btn-primary">${esc(t.modal_cta)}</a>
          <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-ghost">${esc(t.modal_contact)}</a>
        </div>
      </div>
    </div>
  </div>`;
}

/* ==========================================================================
   PAGE BODIES
   ========================================================================== */
function buildHomeBody(lang, locationBlock = "") {
  const t = SITE_CONFIG.i18n[lang];
  const brand = SITE_CONFIG.brand;

  return `
  <section id="hero" class="hero-stage">
    <div id="scene-container" class="hero-3d-canvas" aria-hidden="true"></div>
    <div class="hero-vignette" aria-hidden="true"></div>

    <div class="arch-container hero-frame-mark">
      <span class="cad-coord">${esc(brand.coordinates)}</span>
      <span class="cad-coord hidden sm:inline">${esc(brand.scale)} · ${esc(brand.elevation)}</span>
      <span class="cad-coord">${esc(brand.edition)}</span>
    </div>

    <div class="arch-container hero-copy-wrap">
      <span class="arch-eyebrow mb-5 justify-center">${esc(t.hero_eyebrow)}</span>
      <h1 class="font-heading hero-title">
        <span class="block">${esc(t.hero_title_1)}</span>
        <span class="block hero-title-accent">${esc(t.hero_title_2)}</span>
      </h1>
      <p class="text-sm sm:text-base text-[#C6C2B9] max-w-2xl mx-auto mt-6 mb-8 leading-relaxed">${esc(t.hero_desc)}</p>
      <div class="flex flex-wrap items-center justify-center gap-4">
        <a href="#portfolio" class="arch-btn arch-btn-primary">${esc(t.hero_cta_primary)} ${ICONS.arrowRight}</a>
        <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-ghost">${esc(t.hero_cta_secondary)}</a>
      </div>
      <p class="cad-coord mt-6 m-0">${esc(t.hero_reach)}</p>
    </div>

    <div class="arch-container cad-hud-shell">
      <div class="cad-hud" role="region" aria-label="3D viewport controls">
        <div class="flex flex-wrap items-center gap-5 sm:gap-6">
          <label class="hud-control">
            <input type="checkbox" id="lightToggle" class="sr-only hud-checkbox" checked />
            <span class="hud-switch" aria-hidden="true"><span class="hud-switch-thumb"></span></span>
            <span class="hud-label">${esc(t.hud_lights)}</span>
          </label>
          <span class="hud-divider" aria-hidden="true"></span>
          <label class="hud-control">
            <input type="checkbox" id="wireframeToggle" class="sr-only hud-checkbox" />
            <span class="hud-switch" aria-hidden="true"><span class="hud-switch-thumb"></span></span>
            <span class="hud-label">${esc(t.hud_wireframe)}</span>
          </label>
          <span class="hud-divider" aria-hidden="true"></span>
          <label class="hud-control">
            <span class="hud-label">${esc(t.hud_intensity)}</span>
            <input type="range" id="lightIntensity" min="0" max="100" value="78" class="hud-range" aria-label="${esc(t.hud_intensity)}" />
          </label>
        </div>

        <div class="hud-telemetry">
          <span id="hud-status-dot" class="hud-dot" aria-hidden="true"></span>
          <span id="hud-mode">${esc(t.hud_mode_solid)}</span>
          <span class="text-white/25">|</span>
          <span id="hud-lux">2700K · 328 LX</span>
        </div>
      </div>
    </div>
  </section>

  ${renderBlueprintSection(lang)}
  ${renderMonographLimestoneBand(lang)}
  ${renderServicesGrid(lang)}
  ${renderPortfolioGrid(lang)}
  ${renderMethodologySection(lang)}
  ${renderChefHomepageBand(lang)}
  ${locationBlock}`;
}

function buildLocationBlock({ lang, city, country, description }) {
  const lt = TRANSLATIONS[lang];
  const t = SITE_CONFIG.i18n[lang];
  const heading = replaceTokens(lt.location_heading, { CITY: esc(city), COUNTRY: esc(country) });
  const servicesHeading = replaceTokens(lt.services_heading, { CITY: esc(city) });

  const faqHtml = FAQ.map(
    item => `
    <details class="arch-faq-item">
      <summary>
        <span>${esc(replaceTokens(item.question, { CITY: city, COUNTRY: country }))}</span>
        <span class="faq-plus" aria-hidden="true">+</span>
      </summary>
      <p class="text-sm text-[#A6A39B] leading-relaxed pb-5 m-0">${esc(replaceTokens(item.answer, { CITY: city, COUNTRY: country }))}</p>
    </details>`
  ).join("");

  return `
  <section id="global-location-seo" class="arch-section plate-obsidian border-t border-[#C8A96E]/20" data-location="${esc(city)}">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div class="lg:col-span-6">
          <span class="arch-eyebrow mb-4">${esc(country)} · ${esc(city)}</span>
          <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl text-[#F3F1EC] mb-6 m-0">${heading}</h2>
          <p class="text-base text-[#A6A39B] leading-relaxed mb-8">${esc(description)}</p>
          <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-primary">${esc(lt.cta)} ${ICONS.arrowRight}</a>
        </div>
        <div class="lg:col-span-6">
          <h3 class="font-mono-spec text-xs text-[#C8A96E] mb-4">${servicesHeading}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            ${SITE_CONFIG.services
              .slice(0, 4)
              .map(
                s => `
              <div class="border border-white/10 p-5 bg-[#0E0E11]">
                <span class="font-mono-spec is-numeric text-[10px] text-[#C8A96E]">${esc(s.index)}</span>
                <h4 class="font-heading text-xl text-[#F3F1EC] mt-2 mb-2 m-0">${esc(s[lang].title)}</h4>
                <p class="text-xs text-[#A6A39B] leading-relaxed m-0">${esc(s[lang].summary)}</p>
              </div>`
              )
              .join("")}
          </div>
          <h3 class="font-mono-spec text-xs text-[#C8A96E] mb-2">${esc(t.faq_title)}</h3>
          ${faqHtml}
        </div>
      </div>
    </div>
  </section>`;
}

function buildAboutBody(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const plate = SITE_CONFIG.monographPlates.axonometric;
  const stats = t.mono_stats
    .map(
      st => `
      <div class="border-t border-[#111113]/15 pt-5">
        <div class="font-heading text-4xl text-[#111113]">${esc(st.value)}</div>
        <div class="font-mono-spec text-[10px] text-[#4A4741] mt-1">${esc(st.label)}</div>
      </div>`
    )
    .join("");

  return `
  <section class="pt-32 pb-20 plate-obsidian border-b border-[#C8A96E]/16">
    <div class="arch-container">
      <span class="arch-eyebrow mb-4">${esc(t.nav_about)} · ${esc(SITE_CONFIG.brand.edition)}</span>
      <h1 class="font-heading text-4xl sm:text-6xl lg:text-7xl text-[#F3F1EC] max-w-4xl mb-6 m-0">${esc(t.about_title)}</h1>
      <p class="text-base sm:text-lg text-[#A6A39B] max-w-2xl leading-relaxed mb-8">${esc(t.about_desc)}</p>
      <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-primary">${esc(t.hero_cta_secondary)} ${ICONS.arrowRight}</a>
    </div>
  </section>
  <section class="arch-section plate-limestone">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-6">
          <h2 class="font-heading text-3xl sm:text-4xl text-[#111113] mb-5 m-0">${esc(t.mono_title)}</h2>
          <p class="text-base text-[#4A4741] leading-relaxed mb-6">${esc(t.mono_lead)}</p>
          <p class="text-sm text-[#4A4741] leading-relaxed mb-8">${esc(t.mono_body)}</p>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-6">${stats}</div>
        </div>
        <div class="lg:col-span-6">
          <div class="border border-[#111113]/15 overflow-hidden">
            <picture>
              <source srcset="${esc(plate.avif)}" type="image/avif" />
              <img src="${esc(plate.image)}" alt="${esc(t.mono_caption_1)}" width="${plate.width}" height="${plate.height}" loading="eager" decoding="async" class="w-full h-auto" />
            </picture>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function buildServiceDetailBody(lang, serviceIndex) {
  const svc = SITE_CONFIG.services[serviceIndex];
  const info = svc[lang];
  const t = SITE_CONFIG.i18n[lang];
  const extraSection = serviceIndex === 1 ? renderBlueprintSection(lang) : "";
  const isWeb = serviceIndex === 2;

  return `
  <section class="pt-32 pb-20 plate-obsidian border-b border-[#C8A96E]/16">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-6">
          <span class="arch-eyebrow mb-4">DISCIPLINE ${esc(svc.index)} / 08</span>
          <h1 class="font-heading text-4xl sm:text-6xl text-[#F3F1EC] mb-6 m-0">${esc(info.title)}</h1>
          <p class="text-lg text-[#DFC48E] mb-4 leading-snug">${esc(info.summary)}</p>
          <p class="text-base text-[#A6A39B] leading-relaxed mb-8">${esc(info.dossier)}</p>
          <div class="border-t border-white/10 pt-5 mb-8">
            <span class="dossier-label">${esc(t.dossier_deliverables)}</span>
            <p class="text-sm text-[#F3F1EC] m-0">${esc(info.deliverables)}</p>
          </div>
          <div class="flex flex-wrap gap-4">
            <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-primary">${esc(t.hero_cta_secondary)} ${ICONS.arrowRight}</a>
            <a href="${esc(SITE_CONFIG.brand.whatsapp)}" target="_blank" rel="noopener noreferrer" class="arch-btn arch-btn-ghost">${esc(t.modal_cta)}</a>
          </div>
        </div>
        <div class="lg:col-span-6">
          <div class="border border-[#C8A96E]/30 overflow-hidden bg-[#060606]">
            <picture>
              <source srcset="${esc(svc.avif)}" type="image/avif" />
              <img src="${esc(svc.image)}" alt="${esc(info.title)}" width="${svc.width}" height="${svc.height}" loading="eager" decoding="async" fetchpriority="high" class="w-full h-auto" />
            </picture>
          </div>
          ${isWeb ? `<p class="cad-coord mt-3 m-0">${esc(SITE_CONFIG.brand.coordinates)} · OBSIDIAN DIGITAL ECOSYSTEM</p>` : ""}
        </div>
      </div>
    </div>
  </section>
  ${extraSection}
  ${renderServicesGrid(lang)}`;
}

function buildContactBody(lang) {
  const t = SITE_CONFIG.i18n[lang];
  const brand = SITE_CONFIG.brand;
  const options = SITE_CONFIG.services
    .map(s => `<option value="${esc(s.en.title)}">${esc(s[lang].title)}</option>`)
    .join("");

  return `
  <section class="pt-32 pb-24 plate-obsidian min-h-[85vh]">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div class="lg:col-span-5">
          <span class="arch-eyebrow mb-4">${esc(t.contact_eyebrow)}</span>
          <h1 class="font-heading text-4xl sm:text-6xl text-[#F3F1EC] mb-6 m-0">${esc(t.contact_title)}</h1>
          <p class="text-base text-[#A6A39B] leading-relaxed mb-10">${esc(t.contact_desc)}</p>

          <div class="border-t border-white/10">
            <div class="py-5 border-b border-white/10">
              <span class="dossier-label">Email</span>
              <a href="mailto:${esc(brand.email)}" class="text-base text-[#F3F1EC] hover:text-[#C8A96E] no-underline">${esc(brand.email)}</a>
            </div>
            <div class="py-5 border-b border-white/10">
              <span class="dossier-label">Direct Line / WhatsApp</span>
              <a href="${esc(brand.whatsapp)}" target="_blank" rel="noopener noreferrer" class="font-mono-spec is-numeric text-sm text-[#F3F1EC] hover:text-[#C8A96E] no-underline">${esc(brand.phoneDisplay)}</a>
            </div>
            <div class="py-5 border-b border-white/10">
              <span class="dossier-label">Datum</span>
              <span class="cad-coord">${esc(brand.coordinates)} · Global Remote Desk</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7">
          <div class="bg-[#0E0E11] border border-[#C8A96E]/25 p-6 sm:p-10">
            <form id="superAjaxForm" class="space-y-5" data-msg-sending="${esc(t.form_sending)}" data-msg-success="${esc(t.form_success)}" data-msg-error="${esc(t.form_error)}">
              <input type="hidden" name="access_key" value="${esc(brand.web3formsKey)}" />
              <input type="hidden" name="subject" value="New Project Briefing — Antonio Bishik ARCHEX" />

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label for="f-name" class="dossier-label mb-2">${esc(t.form_name)}</label>
                  <input id="f-name" type="text" name="name" required class="arch-input" placeholder="${esc(t.form_name)}" />
                </div>
                <div>
                  <label for="f-email" class="dossier-label mb-2">${esc(t.form_email)}</label>
                  <input id="f-email" type="email" name="email" required class="arch-input" placeholder="name@studio.com" />
                </div>
              </div>

              <div>
                <label for="f-discipline" class="dossier-label mb-2">${esc(t.form_discipline)}</label>
                <select id="f-discipline" name="discipline" class="arch-input">
                  ${options}
                </select>
              </div>

              <div>
                <label for="f-message" class="dossier-label mb-2">${esc(t.form_message)}</label>
                <textarea id="f-message" name="message" rows="5" required class="arch-input resize-none" placeholder="${esc(t.form_message)}"></textarea>
              </div>

              <button type="submit" id="submitBtn" class="arch-btn arch-btn-primary w-full">${esc(t.form_submit)} ${ICONS.arrowRight}</button>
              <div id="form-feedback" role="status" aria-live="polite"></div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function buildChefBody(lang) {
  const chef = SITE_CONFIG.chefIntelligence;
  if (CHEF_STEALTH) {
    const s = chef.stealth[lang];
    return `
    <section class="pt-32 pb-24 plate-obsidian min-h-[90vh] flex items-center">
      <div class="arch-container">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-6">
            <span class="arch-eyebrow mb-4 flex">${esc(s.eyebrow)}</span>
            <p class="font-mono-spec text-[11px] text-[#C8A96E] border border-[#C8A96E]/35 inline-block px-3 py-1 mb-6 m-0">${esc(s.status)}</p>
            <h1 class="font-heading text-4xl sm:text-6xl text-[#F3F1EC] mb-5 m-0 leading-tight">${esc(s.title)}</h1>
            <p class="font-heading text-xl sm:text-2xl text-[#DFC48E] mb-5 leading-snug">${esc(s.subtitle)}</p>
            <p class="text-sm sm:text-base text-[#A6A39B] leading-relaxed mb-8 max-w-xl">${esc(s.body)}</p>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-white/10 py-5 mb-8">
              ${s.meta
                .map(
                  m => `
                <div>
                  <span class="dossier-label">${esc(m.label)}</span>
                  <span class="text-sm text-[#F3F1EC]">${esc(m.value)}</span>
                </div>`
                )
                .join("")}
            </div>

            <div class="flex flex-wrap gap-4">
              <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-primary">${esc(s.cta)} ${ICONS.arrowRight}</a>
              <a href="${esc(localizedPath(lang, ""))}" class="arch-btn arch-btn-ghost">${esc(s.returnHome)}</a>
            </div>
          </div>

          <div class="lg:col-span-6">
            <figure class="m-0">
              <div class="border border-[#C8A96E]/30 overflow-hidden bg-[#060606]">
                <picture>
                  <source srcset="${esc(chef.avif)}" type="image/avif" />
                  <img src="${esc(chef.image)}" alt="${esc(s.title)}" width="${chef.width}" height="${chef.height}" loading="eager" decoding="async" fetchpriority="high" class="w-full h-auto" />
                </picture>
              </div>
              <figcaption class="cad-coord mt-3">${esc(s.plateLabel)}</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>`;
  }

  const f = chef.full[lang];
  return `
  <section class="pt-32 pb-24 plate-obsidian min-h-[85vh]">
    <div class="arch-container">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
        <div class="lg:col-span-6">
          <span class="arch-eyebrow mb-4">${esc(f.eyebrow)}</span>
          <h1 class="font-heading text-4xl sm:text-6xl text-[#F3F1EC] mb-5 m-0">${esc(f.title)}</h1>
          <p class="text-base sm:text-lg text-[#A6A39B] leading-relaxed mb-8">${esc(f.subtitle)}</p>
          <a href="${esc(localizedPath(lang, "contact"))}" class="arch-btn arch-btn-primary">${esc(f.cta)} ${ICONS.arrowRight}</a>
        </div>
        <div class="lg:col-span-6">
          <div class="border border-[#C8A96E]/30 overflow-hidden bg-[#060606]">
            <picture>
              <source srcset="${esc(chef.avif)}" type="image/avif" />
              <img src="${esc(chef.image)}" alt="${esc(f.title)}" width="${chef.width}" height="${chef.height}" loading="eager" decoding="async" fetchpriority="high" class="w-full h-auto" />
            </picture>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        ${f.pillars
          .map(
            p => `
          <article class="border border-white/10 p-8 bg-[#0E0E11]">
            <span class="font-mono-spec is-numeric text-xs text-[#C8A96E]">${esc(p.index)}</span>
            <h2 class="font-heading text-2xl text-[#F3F1EC] mt-4 mb-3 m-0">${esc(p.title)}</h2>
            <p class="text-sm text-[#A6A39B] leading-relaxed m-0">${esc(p.desc)}</p>
          </article>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

/* ==========================================================================
   WRITE PAGE HELPER
   ========================================================================== */
function writePage(lang, pathname, html) {
  const rel = cleanPath(localizedPath(lang, pathname));
  const outDir = rel ? path.join(DIST_DIR, rel) : DIST_DIR;
  ensureDir(outDir);
  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

function build() {
  console.log("Building Antonio Bishik ARCHEX Architectural Monograph...");
  cleanDist();

  copyFolderSync(ASSETS_DIR, path.join(DIST_DIR, "assets"));
  copyFolderSync(PUBLIC_DIR, DIST_DIR);

  let pageCount = 0;

  // 1. Core Pages × 4 Languages
  for (const lang of LANGUAGES) {
    const t = SITE_CONFIG.i18n[lang];

    writePage(
      lang,
      "",
      renderDocument({
        lang,
        pathname: "",
        activeNav: "home",
        title: t.home_seo_title,
        description: t.home_seo_desc,
        keywords: "Antonio Bishik, ARCHEX, architectural design, 3D visualization, smart spatial systems, web engineering",
        bodyHtml: buildHomeBody(lang),
        include3D: FEATURES.enable3DHero !== false,
        includeLcpPreload: true
      })
    );
    pageCount++;

    writePage(
      lang,
      "about",
      renderDocument({
        lang,
        pathname: "about",
        activeNav: "about",
        title: t.about_seo_title,
        description: t.about_seo_desc,
        bodyHtml: buildAboutBody(lang)
      })
    );
    pageCount++;

    writePage(
      lang,
      "architecture",
      renderDocument({
        lang,
        pathname: "architecture",
        activeNav: "architecture",
        title: t.arch_seo_title,
        description: t.arch_seo_desc,
        bodyHtml: buildServiceDetailBody(lang, 0)
      })
    );
    pageCount++;

    writePage(
      lang,
      "rendering",
      renderDocument({
        lang,
        pathname: "rendering",
        activeNav: "rendering",
        title: t.render_seo_title,
        description: t.render_seo_desc,
        bodyHtml: buildServiceDetailBody(lang, 1)
      })
    );
    pageCount++;

    writePage(
      lang,
      "web-development",
      renderDocument({
        lang,
        pathname: "web-development",
        activeNav: "web-development",
        title: t.web_seo_title,
        description: t.web_seo_desc,
        bodyHtml: buildServiceDetailBody(lang, 2)
      })
    );
    pageCount++;

    writePage(
      lang,
      "contact",
      renderDocument({
        lang,
        pathname: "contact",
        activeNav: "contact",
        title: t.contact_seo_title,
        description: t.contact_seo_desc,
        bodyHtml: buildContactBody(lang)
      })
    );
    pageCount++;

    const chefMeta = CHEF_STEALTH
      ? SITE_CONFIG.chefIntelligence.stealth[lang]
      : SITE_CONFIG.chefIntelligence.full[lang];

    writePage(
      lang,
      "chef-intelligence",
      renderDocument({
        lang,
        pathname: "chef-intelligence",
        activeNav: "chef-intelligence",
        title: chefMeta.pageTitle,
        description: chefMeta.pageDesc,
        robots: CHEF_ENABLED
          ? "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
          : "noindex, nofollow",
        bodyHtml: buildChefBody(lang)
      })
    );
    pageCount++;
  }

  // 2. All 21 Countries / 58 Cities SEO Pages × 4 Languages
  let locationCount = 0;
  for (const lang of LANGUAGES) {
    const lt = TRANSLATIONS[lang];
    for (const [countryKey, countryData] of Object.entries(LOCATIONS)) {
      if (!countryData || !Array.isArray(countryData.cities)) continue;
      const countryName = countryData.country_name || countryKey;
      for (const city of countryData.cities) {
        if (!city || !city.name || !city.slug) continue;
        const cityName = city.name;
        const desc =
          city.unique_descriptions && city.unique_descriptions[lang]
            ? city.unique_descriptions[lang]
            : replaceTokens(lt.location_text, { CITY: cityName, COUNTRY: countryName });
        const title = replaceTokens(lt.meta_title, { CITY: cityName, COUNTRY: countryName });
        const metaDesc = replaceTokens(lt.meta_desc, { CITY: cityName, COUNTRY: countryName });
        const keywords = replaceTokens(lt.keywords, { CITY: cityName, COUNTRY: countryName });
        const pathname = `${countryKey}/${city.slug}`;

        writePage(
          lang,
          pathname,
          renderDocument({
            lang,
            pathname,
            activeNav: "home",
            title,
            description: metaDesc,
            keywords,
            bodyHtml: buildHomeBody(
              lang,
              buildLocationBlock({ lang, city: cityName, country: countryName, description: desc })
            ),
            include3D: FEATURES.enable3DHero !== false,
            includeLcpPreload: true,
            city: cityName,
            country: countryName,
            locationDescription: desc
          })
        );
        locationCount++;
        pageCount++;
      }
    }
  }

  console.log(`Core & Chef pages + ${locationCount} localized city SEO pages built (Total HTML: ${pageCount})`);
  console.log(`Chef Intelligence: enabled=${CHEF_ENABLED}, stealthMode=${CHEF_STEALTH}`);
}

try {
  build();
} catch (err) {
  console.error("BUILD FAILED:", err);
  process.exit(1);
}
