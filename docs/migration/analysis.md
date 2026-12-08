# Siki — Static Site Analysis

**Phase:** 1 — Analyze Source
**Source root:** `/home/jiro/Zdev/siki`
**Source commit:** `19c2299` — Initial commit
**Analyzed:** 2026-12-08
**Scope:** Existing homepage and assets only. No theme files have been generated.
**Rule:** The source site is read-only for this migration.

---

## 1. Executive summary

Siki is a one-page editorial storefront for Japanese everyday objects: furoshiki, tenugui, and handkerchiefs. The page is a single `index.html` with five visual bands — hero, curated collection, everyday-living editorial, philosophy, footer — plus a header nested inside the hero.

The visual identity is strong and specific: warm paper texture, kinari/asa neutrals, ink text, indigo philosophy band, vermilion accent, Cormorant Garamond display type, Jost sans labels, and Japanese Mincho/calligraphy details. It is a good OS 2.0 conversion candidate because the page is already section-shaped.

The main gaps are commercial rather than visual:

- Five product links point to product pages that do not exist.
- No product data, variants, prices, inventory, descriptions, or collection structure exists.
- No cart, checkout, search, account, or policy pages exist.
- The mobile navigation is hidden with no replacement menu.
- The site loads Lovable preview tooling that must not ship in the theme.

The proposed conversion preserves the five bands as editable sections, uses Shopify products for commerce, and keeps the current editorial cards readable before products are created.

---

## 2. Source inventory

| Path | Role | Size | Notes |
| --- | --- | ---: | --- |
| `index.html` | Entire homepage | 1,071 lines | Inline `<style>` at lines 32–851; markup at 854–1071 |
| `assets/styles.css` | Compiled Tailwind v4.3.5 | 76 KB | Preflight + utilities used by the page |
| `assets/fonts.css` | `@font-face` declarations for Inter + Shippori Mincho | 236 KB | **Not linked from `index.html`**; 265 rules pointing at remote `fonts.gstatic.com` URLs |
| `assets/lovable.js` | Lovable preview/editor bridge | minified | Loaded as a module; exclude from the theme |
| `assets/events.js` | Lovable event/analytics SDK | 30 KB | Loaded with Lovable data attributes; exclude |
| `assets/app.js` | React/Lovable preview runtime | minified | **Not referenced by `index.html`**; exclude |
| `assets/favicon.png` | Favicon | — | Keep |
| `images/` | 27 source images | 6.7 MB | 11 used on the homepage; others appear reserved for product pages |
| `.gitignore` | Excludes `stocks/` and editor files | — | `stocks/` is local-only |

No build configuration, package manifest, or source Tailwind file is present. `assets/styles.css` is the compiled artifact.

---

## 3. Route and link inventory

| Link | Destination | Status |
| --- | --- | --- |
| `/` | `index.html` | Exists |
| `#top` | `<main id="top">` | Exists |
| `#collection` | Collection section | Exists |
| `#living` | Everyday Living section | Exists |
| `#about` | Philosophy section | Exists |
| `products/great-wave.html` | Great Wave product | **Missing** |
| `products/playful-cats.html` | Playful Cats product | **Missing** |
| `products/modern-shapes.html` | Modern Shapes product | **Missing** |
| `products/midnight-cats.html` | Midnight Cats product | **Missing** |
| `products/fuji-waves.html` | Fuji & Waves product | **Missing** |
| `shipping-returns.html` | Shipping & Returns | **Missing** |
| `faq.html` | FAQs | **Missing** |
| `privacy-terms.html` | Privacy & Terms | **Missing** |
| `mailto:hello@siki.nz` | Contact email | External mail link |

There is no `robots.txt`, sitemap, collection route, search route, cart route, or 404 page.

**Implication:** the theme must provide native Shopify routes and the merchant must create products and policy pages. Dead source links must not be copied as-is.

---

## 4. Visual system

### 4.1 Palette

| Token | Value | Usage |
| --- | --- | --- |
| `--ink` | `#201f1b` | Body text, footer background |
| `--kinari` | `#f3efe3` | Page background, light text on dark |
| `--asa` | `#e8e0d0` | Secondary surface, Everyday Living band |
| `--ai` | `#203647` | Philosophy band background |
| `--shu` | `#a8392d` | Vermilion accent, type labels, glyphs |
| `--card` | `#faf6ea` | Card surface token (not visibly used on homepage) |
| `--muted` | `#ece6d6` | Muted surface token |
| `--muted-foreground` | `#6b6357` | Muted text token |
| `--border` | `#d9d1bd` | Hairline borders |

Section tints:

- Collection: `rgba(243, 239, 227, .72)` over the paper texture.
- Everyday Living: `rgba(232, 224, 208, .94)`.
- Philosophy: solid `--ai` with light text.
- Footer: solid `--ink`.

The page background is a fixed, cover-sized paper texture (`images/background.jpeg`) behind a transparent page wrapper.

### 4.2 Typography

Loaded via `@import` in the inline style (line 33):

- **Cormorant Garamond** 400/500 + italic — display headings, product names, index numbers, footer tagline.
- **Shippori Mincho** 400/500 — Japanese eyebrow, ritual glyphs, seal.
- **Yuji Syuku** 400 — vertical calligraphy (hero and philosophy marks).
- **Jost** 300/400/500 — body, navigation, labels, buttons.

`assets/fonts.css` declares **Inter** and **Shippori Mincho**, but the file is not linked. Tailwind's `--font-sans` is Inter, but the inline style overrides body text to Jost. Treat `fonts.css` as unused and the `@import` as the actual font source.

Type scale (source values):

| Element | Size | Notes |
| --- | --- | --- |
| Nav / buttons / labels | `.75rem` | Uppercase, `letter-spacing: .18em` |
| Hero eyebrow | `clamp(.9rem, 1.2vw, 1.05rem)` | Mincho, `.15em` |
| Hero title | `clamp(2.9rem, min(6.2vw, 9.6vh), 5.8rem)` | Cormorant, line-height 1.05 |
| Collection heading | `clamp(3rem, 4.4vw, 4rem)` | `#collection h2` overrides Tailwind |
| Living title | `clamp(3.2rem, 6.4vw, 6rem)` | Italic emphasis line |
| Philosophy heading | `clamp(3rem, 4.4vw, 4rem)` | Centered, max 22ch |
| Body / lede | `1rem` | `#collection .text-sm` forced to 1rem |
| Small labels | `.66–.78rem` | Uppercase, wide tracking |
| Footer links | `.92rem` | Jost 300 |

### 4.3 Layout and spacing

| Concern | Value |
| --- | --- |
| Main content width | `1200px` (custom override of Tailwind `max-w-6xl` = 72rem/1152px) |
| Hero width | `1500px` |
| Philosophy text width | `42rem` (Tailwind `max-w-2xl`) |
| Section vertical padding | `clamp(6.25rem, 9vw, 8.75rem)` for collection/living/philosophy |
| Hero | `min-height: 100vh` / `100svh` |
| Collection grid | 55% wide / 45% narrow, gap `clamp(3rem, 7vw, 6rem)` |
| Wide card image ratio | `4 / 5` |
| Narrow card image ratio | `3 / 4` |
| Living image ratio | `3 / 4` |
| Living grid | 3 equal columns |
| Footer grid | `1.6fr 1fr 1fr` |
| Border radius / shadows | None (`border-radius: 0`) |

### 4.4 Breakpoints

| Breakpoint | Behavior |
| --- | --- |
| `max-width: 767px` | Custom mobile rules: nav hidden, hero logo 52px, vertical Japanese hidden, collection stacks, living grids become one column, rituals become glyph + text grid, philosophy mark hidden, footer stacks |
| `min-width: 768px` (Tailwind `md:`) | Utility padding changes only; custom layout is desktop-first above 768 |
| `prefers-reduced-motion: reduce` | Reveal animation disabled |

There is no tablet-specific layout. At 768px the desktop composition is active.

### 4.5 Motion

- Product cards scale image `1.03` on hover/focus over `.6s`.
- Links transition color/gap.
- Reveal: opacity 0 → 1, translateY 26px → 0, 1.15s, stagger 0/70/140ms, triggered by IntersectionObserver.
- Reduced motion disables reveal.

---

## 5. Page structure

| # | Band | Lines | Root classes | Content | Proposed classification |
| --- | --- | --- | --- | --- | --- |
| 1 | Hero | 857–881 | `.hero`, `.hero-inner` | Logo, 3-link nav, eyebrow, H1, lede, CTA, vertical Japanese | Shopify section + global header group |
| 2 | The Collection | 882–963 | `#collection`, `.collection-grid` | Heading + 5 asymmetric product cards | Shopify section + product blocks + commerce component |
| 3 | Everyday Living | 964–1006 | `#living`, `.living-grid`, `.living-rituals` | Eyebrow, title, lede, 3 images, 3 rituals | Shopify section + image/ritual blocks |
| 4 | Our Philosophy | 1007–1014 | `#about` | Vertical 四季 mark, label, heading, paragraph | Shopify section |
| 5 | Footer | 1016–1047 | `footer`, `.footer-inner` | Logo, tagline, 2 link columns, copyright | Footer section group + menu blocks |

`<main id="top">` is the page anchor. Header is inside the hero, not global markup. There is no announcement bar, newsletter, social row, or payment-icon row.

---

## 6. Responsive behavior by component

| Component | Desktop | Mobile (≤767px) |
| --- | --- | --- |
| Header | 3-column grid: logo / centered nav / empty right column | 2-column grid, nav hidden, logo 52px |
| Hero body | copy left + vertical Japanese right | single column, vertical text hidden |
| Collection | 55/45 flex columns, narrow column offset down | stacked, 100% width, no offset |
| Collection cards | wide 4:5, narrow 3:4 | same ratios, full width |
| Living | 3 image columns, 3 ritual columns | one column; ritual becomes glyph + text |
| Philosophy | vertical mark right, centered copy | mark hidden, copy remains |
| Footer | 1.6fr / 1fr / 1fr | one column, 2.5rem gap |

At 390px the hero copy must wrap without horizontal overflow. The hero title's `min(6.2vw, 9.6vh)` clamp is important to preserve.

---

## 7. CSS architecture

### What exists

1. **`assets/styles.css`** — compiled Tailwind v4.3.5, 76 KB. Contains preflight, theme variables, and a large utility layer. Only a subset is used.
2. **Inline `<style>`** — 819 lines of custom CSS after the Tailwind link:
   - Design tokens and token remapping.
   - Footer, section tint, collection gallery, living editorial, philosophy.
   - Reveal animation, paper background, hero.
   - Media queries.
3. **`assets/fonts.css`** — unused in the page; remote font-face declarations.

### Important cascade facts

- The inline style comes after `styles.css`, so it wins over utilities at equal specificity.
- `h1, h2, h3` are set to Cormorant in the inline style, overriding Tailwind's `--font-display: Shippori Mincho`.
- `.mx-auto.max-w-6xl` sets `max-width: 1200px`, overriding Tailwind's 72rem.
- `#collection h2` and `#about h2` override `text-4xl`/`md:text-5xl`.
- `#collection .text-sm` forces `1rem`, overriding Tailwind's `.875rem`.
- `#collection`, `#living`, `#about` set `padding-block`, overriding `py-20 md:py-28`.
- `#collection`, `#living`, `#about` IDs are used for styling **and** navigation anchors.
- `body .bg-secondary` changes the Tailwind secondary surface tint.
- `span.bg-background` is defined but not used by the current markup.
- `.hero-caption`, `.hero-caption-line`, `.hero-caption-dash` are styled but **not present in the markup**. Treat them as dead CSS unless a caption is desired later.

### Classes that must survive migration

Custom classes: `hero*`, `collection-grid`, `collection-col--wide/narrow`, `product-card`, `product-media`, `product-meta`, `product-row`, `product-num`, `product-type`, `product-name`, `living-*`, `ritual*`, `philosophy-*`, `footer-*`, `japanese`, `vertical-japanese`, `reveal`, `is-in`, `index-num`.

Tailwind utilities actually used: `min-h-screen`, `bg-background`, `text-foreground`, `border-t`, `border-border`, `py-20`, `py-24`, `md:py-28`, `md:py-32`, `mx-auto`, `max-w-6xl`, `max-w-2xl`, `px-6`, `flex`, `items-baseline`, `justify-between`, `gap-6`, `text-4xl`, `text-5xl`, `font-bold`, `bg-secondary`, `relative`, `text-center`, `mt-6`, `text-lg`.

### Migration implication

A full Tailwind build is unnecessary. Recommended: a small `base.css` with the preflight subset, the used utilities, the original custom CSS, and tokens. This preserves class names and visual output without shipping the whole compiled framework. The alternative — keeping the 76 KB compiled file — is lower-risk but includes unused CSS.

### CSS risks

- Literal IDs cannot repeat in a theme with addable sections. Convert styling hooks to section-scoped classes or unique section IDs while preserving anchor behavior.
- Hero and body background images are hardcoded in CSS; they must become settings/assets.
- `background-attachment: fixed` is problematic on iOS; test or make it conditional.
- The compiled file includes many unused utility rules; pruning must be verified against the actual markup.

---

## 8. JavaScript

| Script | Purpose | Action |
| --- | --- | --- |
| Inline reveal script (1050–1069) | Adds `.reveal` to collection cards, living images, philosophy block; IntersectionObserver; respects reduced motion | Port to `assets/theme.js`; re-init on `shopify:section:load` |
| `assets/lovable.js` | Lovable preview/editor bridge | **Exclude** |
| `assets/events.js` | Lovable event/analytics SDK with preview data attributes | **Exclude** |
| `assets/app.js` | React/Lovable preview runtime; not referenced by `index.html` | **Exclude** |

There is no product, variant, cart, search, menu, or slider JavaScript in the source. All commerce interaction must be built natively.

Reveal behavior details:

- Selector: `#collection .product-card, #living img, #about > div`
- Adds `.reveal` and `transitionDelay` of `(index % 3) * 70ms`
- Observer: `rootMargin: '0px 0px -8% 0px'`, `threshold: 0.08`
- Unobserves after reveal
- Bails if IntersectionObserver is missing or reduced motion is preferred

This is progressive enhancement done correctly: content is visible until JS adds the hidden class.

---

## 9. Assets

### Used on the homepage

| File | Dimensions | Usage | Notes |
| --- | ---: | --- | --- |
| `images/noren-hero.jpg` | 1920×1080 | Hero background | Preloaded; layered gradients over it |
| `images/siki-logo-cream.png` | 580×581 | Header + footer logo | Transparent PNG; displayed 68px / 64px |
| `images/background.jpeg` | 4645×3011 | Page paper texture | **Actually WebP** despite `.jpeg`; 1.7 MB; fixed cover |
| `images/furoshiki-wave.jpg` | 1024×1024 | Collection 01 | Displayed 4:5 cover crop |
| `images/tenugui-cats.jpg` | 1920×1920 | Collection 03 | Displayed 4:5 cover crop |
| `images/tenugui-wall-shapes.jpg` | 1080×1080 | Collection 05 | Displayed 4:5 cover crop |
| `images/furoshiki-cats-wrap.jpg` | 1280×1280 | Collection 02 | Displayed 3:4 cover crop |
| `images/tenugui-fuji.jpg` | 720×720 | Collection 04 | Displayed 3:4 cover crop |
| `images/living-tenugui-navy.jpg` | 1024×1280 | Living image 1 | 4:5 source, displayed 3:4 |
| `images/living-furoshiki-gift.jpg` | 830×479 | Living image 2 | **Landscape source displayed 3:4** — heavy intentional crop |
| `images/living-carry.jpg` | 920×920 | Living image 3 | Square displayed 3:4 |
| `assets/favicon.png` | — | Favicon | Keep |

### Unused on the homepage

Likely reserved for future product/detail pages; do not delete without approval:

`Hero.png` (784×845), `Siki1.png` (581×581), `Siki2.png` (580×581), `siki-logo-navy.png` (581×581), `siki-mark-cream.png` (295×291), `siki-mark-navy.png` (295×291), `everyday.png` (730×826), `noren.jpeg` (583×583), `carry.jpeg` (**AVIF**, 120 KB), `furoshiki-floral-green.jpg` (500×500), `furoshiki-geometric.jpg` (1200×1200), `furoshiki-gift-floral.jpg` (700×450), `furoshiki-gift.jpg` (830×479), `furoshiki-wrapping-blue.jpg` (2000×2000), `tenugui-cat-pattern.jpg` (2048×2048), `tenugui-navy-wall.jpg` (1024×1280).

### Asset risks

- `background.jpeg` is WebP; `carry.jpeg` is AVIF. Rename/convert honestly when packaging.
- `background.jpeg` is 1.7 MB and used as a fixed full-screen cover; optimize and consider a smaller variant or subtle CSS texture.
- Product images are square/landscape but displayed in portrait ratios. Preserve `object-fit: cover` rather than changing source crops.
- `fonts.css` references remote Google Fonts and is not used. Do not ship 236 KB of unused CSS.
- Fonts should be bundled locally or deliberately loaded from the Google CDN after approval.

---

## 10. Content inventory

### Hero

- Eyebrow: `日本の美、日々の暮らしへ。`
- H1: `Beauty woven<br>into the<br>everyday.`
- Lede: `A collection of distinctive objects from Japan, where tradition meets the art of everyday living.`
- CTA: `Explore the collection ↓` → `#collection`
- Vertical text: `美を紡ぎ、日々を彩る`
- Logo alt: `Siki — Japanese Everyday Design`
- Nav: `Collection`, `Everyday Living`, `Philosophy`

### The Collection

Heading: `The Collection`

| # | Type | Name | Column | Image | Alt |
| --- | --- | --- | --- | --- | --- |
| 01 | Furoshiki | Great Wave | Wide | `furoshiki-wave.jpg` | Furoshiki printed with Hokusai's Great Wave, laid out flat |
| 02 | Furoshiki | Midnight Cats | Narrow | `furoshiki-cats-wrap.jpg` | Hands tying a dark furoshiki with a cat pattern around a box |
| 03 | Tenugui | Playful Cats | Wide | `tenugui-cats.jpg` | Tenugui with a playful cat pattern draped over a wooden rail |
| 04 | Tenugui | Fuji & Waves | Narrow | `tenugui-fuji.jpg` | Tenugui with a Mount Fuji and wave print hung as wall art |
| 05 | Tenugui | Modern Shapes | Wide | `tenugui-wall-shapes.jpg` | Tenugui with a minimal geometric pattern on a shelf in a modern interior |

Cards show number + type + name. They do **not** show price, description, or variants. Preserve that editorial choice on the homepage; the product page can show commerce details.

### Everyday Living

- Eyebrow: `The art of everyday living`
- Title: `Small rituals.<br><em>Lasting beauty.</em>`
- Lede: `Simple Japanese traditions, woven into modern everyday life.`
- Images: navy tenugui wall, furoshiki-wrapped gift, hands holding a furoshiki bundle with eucalyptus
- Rituals:
  - `飾る` / Display / `Bring a little art into your space.`
  - `包む` / Wrap / `Make the wrapping part of the gift.`
  - `持ち歩く` / Carry / `Take a little beauty wherever you go.`

### Philosophy

- Label: `Our Philosophy`
- Heading: `Seasons change.<br>Beauty remains.`
- Body: `Rooted in Japanese aesthetics. Chosen for the way we live, season after season.`
- Vertical mark: `四季`

### Footer

- Logo: cream Siki logo
- Tagline: `Japanese craftsmanship for everyday life.`
- Explore: `The Collection` (#collection), `Everyday Living` (#living), `Our Philosophy` (#about), `Contact` (mailto:hello@siki.nz)
- Information: `Shipping & Returns`, `FAQs`, `Privacy & Terms`
- Copyright: `© 2026 Siki`

### Commerce content

There is **no** product description, price, variant, SKU, stock state, material, dimension, care instruction, shipping claim, or return policy in the source. These must come from the merchant. Existing names/types/images are safe to reuse as editorial defaults, but they are not a complete product catalog.

---

## 11. Commerce gaps

| Requirement | Source status | Action |
| --- | --- | --- |
| Product listing | Curated editorial cards only | Build `main-collection` + product-card snippet; homepage stays curated |
| Collection pages | Missing | Shopify collection template |
| Product detail pages | 5 links, no files | Shopify product template + real products |
| Product media | Images exist, no gallery pages | Use product media with source images after upload |
| Variant selection | None | Native Shopify variants |
| Dynamic pricing | None | `money` filters |
| Availability / sold out | None | `variant.available` |
| Quantity | None | Native quantity input |
| Add to cart | None | `{% form 'product' %}` |
| Cart updates / remove | None | Standard cart form |
| Checkout | None | Shopify checkout |
| Search | None | Search route/template |
| Pages / 404 | Policy links missing | Shopify pages + 404 template |
| Account | None | Out of scope unless requested |

**Manual configuration required:** create 5 products (or the real catalog), create collections, create policy/FAQ pages, create menus (`main-menu`, `footer-explore`, `footer-information`), upload images, set currency/shipping/taxes in Shopify admin.

---

## 12. Accessibility observations

### Strengths

- Semantic landmarks: `<main>`, `<header>`, `<nav>`, `<footer>`, `<section>`.
- `aria-label` on primary/footer navigation and hero section.
- Decorative Japanese marks are `aria-hidden`.
- Product card images have descriptive alt text.
- Reveal respects `prefers-reduced-motion` and does not hide content without JS.
- Desktop nav links are real anchors with visible hover.

### Issues to fix or decide

1. **Mobile navigation is hidden at ≤767px with no replacement.** This is the highest-priority accessibility/navigation gap. A menu button/drawer must be added.
2. **No skip link.** Add one in `theme.liquid`.
3. **Low contrast:** `product-num` (`rgba(32,31,27,.42)` on kinari) computes to ~**2.52:1** — below 4.5:1 for 16px text. Footer column titles (`rgba(243,239,227,.48)` on ink) compute to ~**4.34:1**, slightly below 4.5:1 at ~11px. Other checked combinations pass on solid backgrounds, but hero text sits on a variable image and needs screenshot testing.
4. **No width/height on content images.** CSS aspect-ratio prevents most shift, but intrinsic dimensions should be added.
5. **Hero text over image** needs contrast validation at 390/768/1440 with the actual crop. The layered gradients are designed for this but vary with image loading.
6. **Focus styling:** product cards scale on `:focus-visible`, but nav/link focus relies on browser defaults. Verify a visible focus ring.
7. **No search/cart affordances** in the header. Adding them must not break the minimal header composition.
8. **Fixed background texture** can cause performance issues on mobile; test.
9. **External fonts** may cause FOUT/layout shift; bundle or preload deliberately.
10. **`aria-hidden` on the vertical text** is correct for decoration; ensure the same meaning is available in the main copy if it matters.

---

## 13. Conversion classification

| Source | Classification | Target | Notes |
| --- | --- | --- | --- |
| Header + nav (inside hero) | Global layout | `sections/header.liquid` in `header-group.json` | Transparent over hero, solid on other templates; add mobile menu + cart |
| Hero | Shopify section | `sections/hero.liquid` | Content settings + background image picker |
| Collection band | Shopify section | `sections/collection-gallery.liquid` | Curated blocks, not a generic grid |
| Product cards | Shopify blocks + snippet | `product_card` block + `snippets/product-card.liquid` | Product picker + editorial fallback |
| Everyday Living | Shopify section + blocks | `sections/editorial-living.liquid` | Image blocks + ritual blocks |
| Philosophy | Shopify section | `sections/philosophy-banner.liquid` | Text + vertical mark + background color |
| Footer | Global layout | `sections/footer.liquid` in `footer-group.json` | Logo/tagline/copyright + menu blocks |
| Paper texture | Static asset + global setting | `assets/` + `--page-background` | Fixed attachment decision |
| Fonts | Static asset + global typography settings | `assets/fonts/` + settings | Bundle locally preferred |
| Logos/marks | Static assets + image pickers | `assets/` + settings | Cream/navy variants |
| Content images | Static assets + image_picker defaults | `assets/` + sections | Upload to Shopify Files where possible |
| Reveal script | Static asset | `assets/theme.js` | Re-init on section load |
| `lovable.js`, `events.js`, `app.js` | Excluded tooling | — | Do not ship |
| Missing product pages | Shopify-native commerce | `templates/product.json`, `main-product` | Requires real product data |
| Missing policy pages | Shopify templates/pages | `templates/page.json` + admin pages | Content required |
| Cart/search/404 | Shopify-native commerce | `main-cart`, `main-search`, `main-404` | No source design; derive from brand |

---

## 14. Proposed theme architecture

```text
shopify-theme/
├── assets/
│   ├── base.css                     # preflight subset + used utilities + custom CSS
│   ├── theme.js                     # reveal + menu + optional commerce enhancements
│   ├── favicon.png
│   ├── logo-cream.png
│   ├── logo-navy.png                # if used by product/page templates
│   ├── mark-cream.png
│   ├── mark-navy.png
│   ├── paper-texture.webp           # renamed background.jpeg
│   ├── hero-noren.jpg
│   ├── collection-*.jpg             # default/fallback images
│   ├── living-*.jpg
│   └── fonts/                       # bundled woff2, if approved
├── config/
│   ├── settings_schema.json
│   └── settings_data.json
├── layout/
│   └── theme.liquid
├── locales/
│   ├── en.default.json
│   └── en.default.schema.json
├── sections/
│   ├── header-group.json
│   ├── footer-group.json
│   ├── header.liquid
│   ├── footer.liquid
│   ├── hero.liquid
│   ├── collection-gallery.liquid
│   ├── editorial-living.liquid
│   ├── philosophy-banner.liquid
│   ├── main-product.liquid
│   ├── main-collection.liquid
│   ├── main-list-collections.liquid
│   ├── main-cart.liquid
│   ├── main-search.liquid
│   ├── main-page.liquid
│   └── main-404.liquid
├── snippets/
│   ├── meta-tags.liquid
│   ├── icon.liquid
│   ├── product-card.liquid
│   ├── price.liquid
│   └── pagination.liquid
└── templates/
    ├── index.json                   # hero → gallery → living → philosophy
    ├── product.json
    ├── collection.json
    ├── list-collections.json
    ├── cart.json
    ├── search.json
    ├── page.json
    ├── page.contact.json
    └── 404.json
```

### Global settings

- Brand colors: ink, kinari, asa, ai, shu
- Typography: heading family, body family, Japanese family (selects over bundled fonts)
- Content width (default 1200px)
- Section spacing
- Button style (underline / solid; radius only if approved)
- Paper background image + fixed attachment toggle
- Favicon
- Logo fallback

### Section responsibilities

- `header`: logo, menu, cart, mobile menu, transparent-over-hero behavior.
- `hero`: eyebrow, heading, lede, CTA, vertical text, background image, overlay strength.
- `collection-gallery`: heading + curated `product_card` blocks with wide/narrow placement.
- `editorial-living`: eyebrow, title/emphasis, lede, image blocks, ritual blocks.
- `philosophy-banner`: label, heading, body, vertical mark, colors.
- `footer`: logo, tagline, menu blocks, copyright.

### Commerce templates

No source design exists for product/collection/cart/search. Derive them from the same tokens: Cormorant titles, Jost labels, kinari background, ink text, vermilion accent, square corners, hairlines. Mark them as extrapolated in the delivery notes.

---

## 15. Risks and technical notes

1. **Product data is the critical path.** The collection gallery cannot become fully commercial until products exist. The theme can preserve the editorial look with product pickers + fallback images, but it must not invent prices.
2. **JSON templates cannot preset an `image_picker` to a theme asset.** Either upload images to Shopify Files first, or ship a documented asset-fallback bridge. This affects the out-of-box fidelity of the homepage.
3. **Literal IDs.** `#collection`, `#living`, `#about` are both style hooks and anchors. Reusable sections need unique IDs; anchor IDs must be settings and uniqueness-checked.
4. **Header composition.** The original header lives inside the hero and has no cart/search. Moving it to a section group changes the overlay mechanics. The transparent-over-hero approach must be verified at all viewports.
5. **Mobile navigation.** The source simply hides the nav. Adding a drawer is a necessary functional change and needs design approval.
6. **Contrast.** Fixing the index number and footer column title will slightly change the visual weight. Needs approval or an accessibility exception.
7. **Fonts.** Bundling Google Fonts requires downloading the correct subsets and licenses. Keeping the CDN preserves fidelity but adds an external dependency.
8. **Paper texture.** 1.7 MB fixed background is a performance risk, especially on mobile.
9. **Image crops.** The living gift image is landscape displayed as portrait; preserve the crop intentionally.
10. **Missing pages.** Shipping, FAQ, privacy, and product pages cannot be migrated from source because they do not exist.
11. **No store access.** Theme Check can run locally, but Theme Editor and commerce validation require a development store and a preview URL.
12. **Checkout is hosted.** The theme controls cart, not checkout styling or payment.
13. **Tailwind pruning.** Removing utilities incorrectly can break layout. Prune only against the final markup and verify with screenshots.
14. **Source tooling.** Never ship Lovable preview scripts or tracking attributes.

---

## 16. Unresolved decisions

These need approval before Phase 2/3:

1. **Header model:** global transparent header over the hero (recommended) vs. a hero-owned header plus a separate solid header for inner pages.
2. **Product source:** upload the five source images to Shopify Files and create products before the theme is finalized, or use a temporary bundled-asset fallback in the gallery blocks. Recommended: create real products and upload images; use fallbacks only for the initial visual check.
3. **Mobile navigation design:** full-screen overlay, slide-in drawer, or a simple disclosure under the header. Recommended: compact slide-in/drop-down consistent with the existing typography.
4. **Cart/search affordances:** the source has none. Confirm adding a minimal cart link/count and search entry to the header.
5. **Inner-page design:** product, collection, cart, search, and policy pages have no source. Approve a brand-derived layout.
6. **Typography delivery:** bundle fonts locally (recommended) vs. keep Google Fonts CDN.
7. **CSS strategy:** prune Tailwind to a small utility layer (recommended) vs. ship the compiled 76 KB file.
8. **Policy/FAQ content:** who supplies the copy for Shipping & Returns, FAQs, and Privacy & Terms?
9. **Anchor IDs:** keep `#collection`, `#living`, `#about` as editable anchor settings, or accept section-ID URLs.
10. **Contrast fixes:** approve slight color/opacity changes for the product index and footer column labels.
11. **Currency/locale:** the copy references New Zealand; confirm store currency (NZD?) and whether multiple locales are required.
12. **Store access:** provide a development store/theme preview for Theme Editor and commerce validation, or accept a locally validated theme with those gates marked Blocked.
13. **Image handling:** approve converting/renaming the WebP/AVIF assets and optimizing the 1.7 MB texture.
14. **Scope of inner pages:** confirm that product/collection/cart/search/page/404 are in scope now, and whether blog/account/contact are out of scope.

---

## 17. Recommended Phase 2 sequence (after approval)

1. Create `shopify-theme/` foundation: layout, settings, locales, section groups, `base.css`, `theme.js`.
2. Port the five homepage bands in source order.
3. Add the mobile menu, cart link, and skip link.
4. Build native product, collection, cart, search, page, and 404 templates.
5. Upload/define products and images; replace fallbacks with real pickers.
6. Run `scripts/validate-theme.sh`, Theme Check, and 390/768/1440 screenshot comparison.
7. Run Theme Editor and commerce checks in a development store.
8. Deliver `docs/migration/validation.md` with Passed/Failed/Blocked statuses.

**No theme files will be created until this plan is approved.**
