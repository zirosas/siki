# Validation Report

- Theme: `shopify-theme/`
- Source: `index.html` + `assets/` + `images/` (unmodified)
- Date: 2026-12-08
- Shopify CLI: 5.0.1
- Theme Check: 5.0.1 (`shopify theme check`)
- Store: not connected (no domain or credentials supplied)
- Browser: Chromium 158.0.8127.36

## Summary

| Gate | Status | Evidence |
| --- | --- | --- |
| 1. Structure | **Passed** | 21 automated checks in `.agents/skills/html-to-shopify/scripts/validate-theme.sh shopify-theme` (0 failures, 0 warnings) |
| 2. Shopify Theme Check | **Passed** | `shopify theme check --path shopify-theme --fail-level error --no-color`; 36 files inspected, 0 offenses |
| 3. JSON/schema | **Passed** | 14 JSON files parsed; schemas and template references checked by the validator |
| 4. Assets | **Passed** | 11 `asset_url` references resolved; local formats verified with `file` |
| 5. HTML and accessibility | **Partial** | Static review only: heading order, alt text, form labels, reduced-motion and duplicate IDs were reviewed, but no screen-reader/keyboard audit was run |
| 6. Responsive comparison | **Partial / theme render blocked** | Source screenshots captured at 390/768/1440. A static `base.css` preview was captured and inspected, but the Shopify-rendered theme could not be previewed without a store |
| 7. Theme Editor | **Blocked** | Store access required |
| 8. Commerce | **Blocked** | Store access and product data required |
| 9. Content fidelity | **Passed** | Source copy, Japanese text, alt text and visual tokens preserved; no invented product data |

## Evidence

### Structure and static validation

```bash
bash .agents/skills/html-to-shopify/scripts/validate-theme.sh shopify-theme
```

Result: `Validation passed (with 0 warning(s)).`

### Theme Check

```bash
shopify theme check --path shopify-theme --fail-level error --no-color
```

Result: `36 files inspected with no offenses found.`

### Asset references

```bash
grep -RhoE "'[^']+' \| asset_url" shopify-theme | sort -u
```

All 11 referenced assets exist under `shopify-theme/assets/`.

Image formats were checked with `file`:

- All `*.jpg` files are JPEG.
- `paper-texture.webp` is WebP.
- `favicon.png`, logos and marks are PNG.

### Source and static preview screenshots

| Viewport | Source | Static theme preview |
| --- | --- | --- |
| 390 × 844 | `docs/migration/screens/original-mobile.png` | `docs/migration/screens/theme-preview-mobile.png` |
| 768 × 1024 | `docs/migration/screens/original-tablet.png` | `docs/migration/screens/theme-preview-tablet.png` |
| 1440 × 900 | `docs/migration/screens/original-desktop.png` | `docs/migration/screens/theme-preview-desktop.png` |

A full-page static preview is available as `docs/migration/screens/theme-preview-desktop.pdf`.

**Important:** the static previews use the original source markup with `shopify-theme/assets/base.css`, plus a static approximation of the global header and footer. They are **not** a Shopify-rendered theme. They were used to check typography, spacing, aspect ratios and the transparent header overlay. The Shopify-rendered theme still needs a real preview before visual sign-off.

## Static preview observations

- The transparent header renders over the hero at 1440 px and 390 px.
- At 768 px the search/cart labels are hidden so the nav and actions do not collide; search and cart remain reachable as icons.
- Hero, collection gallery, Everyday Living, Philosophy and footer match the source layout in the static preview.
- `prefers-reduced-motion` disables the reveal animation.
- No duplicate literal IDs were found by the validator.

## Not yet verified

### Theme Editor

Requires a store connection. Not checked:

- Section add/remove/reorder/duplicate
- Settings labels and live updates
- Section reload JS reinitialization
- Image replacement behavior

### Commerce

Requires a store with products. Not checked:

- Product page rendering with one/multiple variants
- Sold-out state
- Collection listing, pagination, sorting
- Cart add/update/remove/empty states
- Checkout navigation
- Search hit/miss
- NZD money formatting in real Shopify context

### Accessibility audit

Not checked with assistive technology or automated tooling:

- Screen-reader announcements
- Full keyboard walkthrough on every template
- Automated contrast checks on all combinations

## Blockers

- **Store domain/credentials not supplied** — Theme Editor, Shopify-rendered preview, live commerce validation, and currency formatting cannot run.
- **No product catalog exists** — commerce templates can only be smoke-checked statically; gallery cards intentionally fall back to bundled images until products/images exist in Shopify.
- **Policy/FAQ copy not supplied** — `page.contact` renders merchant content only; policy links resolve to Shopify policies when they exist and are hidden otherwise. No legal or policy text was invented.

## Accepted warnings

None. Theme Check reported 0 offenses.

## Commands run

```bash
bash .agents/skills/html-to-shopify/scripts/validate-theme.sh shopify-theme
shopify theme check --path shopify-theme --fail-level error --no-color
node --version
shopify version
chromium --headless=new --window-size=390,844 --screenshot=docs/migration/screens/original-mobile.png file:///home/jiro/Zdev/siki/index.html
chromium --headless=new --window-size=768,1024 --screenshot=docs/migration/screens/original-tablet.png file:///home/jiro/Zdev/siki/index.html
chromium --headless=new --window-size=1440,900 --screenshot=docs/migration/screens/original-desktop.png file:///home/jiro/Zdev/siki/index.html
chromium --headless=new --window-size=390,844 --screenshot=docs/migration/screens/theme-preview-mobile.png <static-preview-file>
chromium --headless=new --window-size=768,1024 --screenshot=docs/migration/screens/theme-preview-tablet.png <static-preview-file>
chromium --headless=new --window-size=1440,900 --screenshot=docs/migration/screens/theme-preview-desktop.png <static-preview-file>
chromium --headless=new --no-pdf-header-footer --print-to-pdf=docs/migration/screens/theme-preview-desktop.pdf <static-preview-file>
```
