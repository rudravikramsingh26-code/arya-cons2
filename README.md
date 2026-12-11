# Aarya Consultants (`arya-cons2`)

Modernized full website for **Aarya Consultants** combining all original imagery, hero video, awards gallery (`Wall of Frames`), client stories, Samman Older Care, Corporate Profile, and the **AI Mutual Fund Portfolio Analyzer** (`rudravikramsingh26-code/aarya_consultants`) with upgraded responsive UI, accessibility, and parser/UI bug fixes.

## Key Pages & Features
- **`index.html`** — Video hero, fiduciary trust overview, interactive executive dashboard, partner logos strip, capabilities, Wall of Frames awards carousel, Client Stories YouTube player, Direct Partner Desk drawer.
- **Practice Pages** — `services.html`, `financial-planning.html`, `financial-services.html`, `taxation.html`, `accounts-audit.html`, `legal-services.html`, `hr-solutions.html`, `elderly-care.html`, `corporate-profile.html`, `about-agc.html`.
- **AI Portfolio Analyzer & Calculators** — `tools.html`, `portfolio-analyzer.html`, `analyzer-standalone.html`, `engine/portfolio-engine.js`, `portfolio-suite.js` (client-side PDF.js + Tesseract.js OCR CAS parsing + live AMFI/MFAPI NAV reconciliation).
- **Engagement & Legal** — `career.html`, `contact.html`, `privacy-policy.html`, `terms-condition.html`, `disclaimer.html`.

## Key Upgrades & Bug Fixes
1. **Services Dropdown & Mobile Scroll Lock:** Click + hover + `Escape` support without click/hover race; `html.mobile-menu-open` locks background scroll with a single scrollbar.
2. **Resilient Scroll-Reveal & Anchor Jumps:** Sweep fallback prevents `[data-reveal]` sections from staying invisible after fast scroll or `#anchor` navigation.
3. **Zero Missing Assets / Legal Routes:** Added `privacy-policy.html`, `terms-condition.html`, `disclaimer.html`, `accounts-audit.html`, `about.html`; fixed missing `favicon.svg` and broken local `fonts/*.woff2` rules.
4. **Footer & Form UX:** Non-overlapping clearance for floating desktop buttons and mobile sticky bar; full inline validation on `career.html` (`roleSelect` + 5 MB CV check) and `contact.html`.
5. **CAS Statement Parser Fix (`tools.html`):** Reconciles `units × NAV` across candidate tokens using minimum error so funds at a slight loss never swap Cost and Market Value, and strips ISIN tokens before numeric parsing (`7/7` passing in `tests/cas-parser.test.cjs`).

## Run Locally & Test
```bash
node --test tests/cas-parser.test.cjs
python -m http.server 8080
```
