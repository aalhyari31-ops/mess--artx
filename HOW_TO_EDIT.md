# HOW TO EDIT — Antonio Bishik™ ARCHEX (10-Second Guide)

Everything you edit lives inside two JSON files in `data/`. You do **not** need to touch HTML, CSS, or JavaScript.

---

## 1. Turn `Chef Intelligence` ON / OFF or Exit Stealth Mode
Open `data/site-config.json` and edit the `features` block at the top:

```json
"features": {
  "chefIntelligenceEnabled": false,
  "chefIntelligenceStealthMode": true,
  "enable3DHero": true,
  "enableIntroCurtain": false
}
```

- `"chefIntelligenceEnabled": false` → Completely hidden from navigation, homepage, footer, and `sitemap.xml` (`noindex, nofollow`).
- `"chefIntelligenceEnabled": true` → Adds the division to navigation, homepage flagship band, and `sitemap.xml`.
- `"chefIntelligenceStealthMode": true` → Even if someone visits `/chef-intelligence/` directly, they see **only** the ultra-minimal "Private Hospitality Systems — By Invitation" dossier.
- `"chefIntelligenceStealthMode": false` → Unlocks the full pre-built showcase sections already stored inside `data/site-config.json` → `chefIntelligence.full`.

---

## 2. Change Hero Copy, Contact Info, Phone, Email, or Translations
Open `data/site-config.json`:
- `brand` → brand mark, email, phone, WhatsApp link, Instagram link, Web3Forms key, coordinates (`39°55'N · 32°51'E`), scale, and elevation datum.
- `audio` → toggle ambient luxury MP3 audio (`"enabled": true/false`), swap `"primaryTrack"` (`/assets/sound/mafia-song.mp3`), or adjust `"defaultVolume"` (`0.25`).
- `i18n.en` / `i18n.ar` / `i18n.tr` / `i18n.es` → every headline, button, nav item, form label, footer line, and SEO title/description.
- `services` → the 8 disciplines (`01`–`08`).
- `methodology` → the 4 methodology phases (`01 / 04`–`04 / 04`).
- `blueprintPlate` → the before/after Blueprint-to-Reality slider image paths and labels.

---

## 3. Swap Any Photo or Add a New Portfolio Project
1. Drop your optimized image (`.webp` and optionally `.avif`) into:
   - `src/assets/projects/` (portfolio boards & blueprint pairs)
   - `src/assets/services/` (service discipline images)
   - `src/assets/chef/` (Chef Intelligence division plates)
2. Open `data/projects.json` and either:
   - Replace `"image"` / `"avif"` (and update `"width"` / `"height"` to match the real pixel size so `CLS = 0`).
   - Duplicate an existing object, give it a new `"id"` and `"plate"` (e.g. `"PLATE 07"`), and fill in its `en`, `ar`, `tr`, `es` fields.

The homepage exhibition grid AND the full-screen Lightbox dossier automatically update on the next build.

---

## 4. Rebuild & Verify
Run from the project root:

```bash
npm run build
```

This runs:
1. `node scripts/build.js` → builds all core pages, 4 languages (`en`, `ar`, `tr`, `es`), and 232 city SEO pages into `dist/`.
2. `node scripts/performance.js` → compiles Tailwind v4, minifies CSS, updates `dist/sitemap.xml` and `dist/robots.txt`.
3. `node scripts/seo-check.js` → validates zero errors, zero warnings, intact `hreflang`, canonicals, JSON-LD, and `width`/`height` attributes.

---

## 5. Deploy
Commit and push `data/`, `src/`, and the regenerated `dist/`:

```bash
git add -A
git commit -m "chore: update monograph content"
git push origin main
```
